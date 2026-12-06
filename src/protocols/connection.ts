// ═════════════════════════════════════════════════════════════
// ☬ DIABLO BAILEYS — نواة الاتصال فائقة الاستقرار
// Watchdog + Health Check + Exponential Backoff + Retry
// ═════════════════════════════════════════════════════════════

import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  Browsers,
  makeCacheableSignalKeyStore,
  fetchLatestBaileysVersion,
  delay,
  WASocket,
  WAMessage,
  AnyMessageContent,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import { EventEmitter } from 'events';
import type { DiabloConfig, ConnectionStatus } from '../types/index.js';

export class DiabloCore extends EventEmitter {
  public sock: WASocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts: number;
  private reconnectDelay = 1000;
  private maxReconnectDelay = 60000;
  private isConnecting = false;
  private isOpen = false;
  private watchdog: NodeJS.Timeout | null = null;
  private healthCheck: NodeJS.Timeout | null = null;
  private messageStore = new Map<string, WAMessage>();
  private config: DiabloConfig;
  private logger: pino.Logger;
  private lastDisconnect?: string;

  constructor(config: DiabloConfig = {}) {
    super();
    this.config = config;
    this.maxReconnectAttempts = config.maxReconnectAttempts || 15;
    this.logger = pino({ level: config.logLevel || 'silent' });
  }

  // ── الاتصال الرئيسي ──
  async connect(): Promise<WASocket> {
    if (this.isConnecting) throw new Error('Already connecting');
    this.isConnecting = true;

    try {
      const { state, saveCreds } = await useMultiFileAuthState(
        this.config.sessionPath || './session'
      );

      let version: [number, number, number] | undefined;
      try {
        const v = await Promise.race([
          fetchLatestBaileysVersion(),
          delay(10000).then(() => { throw new Error('timeout'); }),
        ]);
        version = v.version;
      } catch {
        // استخدام الإصدار الافتراضي
      }

      this.sock = makeWASocket({
        ...(version ? { version } : {}),
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(state.keys, this.logger),
        },
        logger: this.logger,
        browser: this.config.browser || Browsers.macOS('Diablo', '3.0.0'),
        markOnlineOnConnect: this.config.markOnline ?? false,
        syncFullHistory: this.config.syncHistory ?? false,
        shouldSyncHistoryMessage: () => false,
        generateHighQualityLinkPreview: false,
        keepAliveIntervalMs: this.config.keepAliveMs || 25000,
        connectTimeoutMs: this.config.connectTimeoutMs || 60000,
        defaultQueryTimeoutMs: 30000,
        retryRequestDelayMs: 250,
        maxMsgRetryCount: 5,
        getMessage: async (key) => {
          const stored = this.messageStore.get(key.id || '');
          return stored?.message || undefined;
        },
      });

      // تخزين الرسائل المرسلة (لإعادة الإرسال عند الطلب)
      this.sock.ev.on('messages.upsert', ({ messages }) => {
        messages.forEach(msg => {
          if (msg.key?.id) {
            this.messageStore.set(msg.key.id, msg);
            if (this.messageStore.size > 2000) {
              const firstKey = this.messageStore.keys().next().value;
              this.messageStore.delete(firstKey);
            }
          }
        });
      });

      // مراقبة حالة الاتصال
      this.sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) this.emit('qr', qr);

        if (connection === 'open') {
          this.isOpen = true;
          this.reconnectAttempts = 0;
          this.reconnectDelay = 1000;
          this.lastDisconnect = undefined;
          this.emit('open', this.sock);
          this.startHealthCheck();
        }

        if (connection === 'close') {
          this.isOpen = false;
          this.lastDisconnect = lastDisconnect?.error?.output?.statusCode
            ? DisconnectReason[lastDisconnect.error.output.statusCode] || 'unknown'
            : 'unknown';
          this.stopHealthCheck();
          this.handleDisconnect(lastDisconnect);
        }
      });

      // حفظ بيانات الاعتماد
      this.sock.ev.on('creds.update', saveCreds);

      // أحداث أخرى
      this.sock.ev.on('messages.upsert', (update) => this.emit('messages', update));
      this.sock.ev.on('group-participants.update', (update) => this.emit('participants', update));
      this.sock.ev.on('groups.update', (update) => this.emit('groups', update));
      this.sock.ev.on('presence.update', (update) => this.emit('presence', update));
      this.sock.ev.on('contacts.update', (update) => this.emit('contacts', update));

      // بدء المراقبة
      this.startWatchdog();
      this.isConnecting = false;
      return this.sock;

    } catch (error) {
      this.isConnecting = false;
      this.emit('error', error);
      throw error;
    }
  }

  // ── معالجة الانقطاع ──
  private handleDisconnect(lastDisconnect: any) {
    const statusCode = lastDisconnect?.error?.output?.statusCode;
    const reason = DisconnectReason[statusCode] || 'unknown';

    console.log(`[DiabloCore] Disconnected: ${reason} (${statusCode})`);

    // أكواد لا تحتاج إعادة اتصال
    const noReconnectCodes = [
      DisconnectReason.loggedOut,
      DisconnectReason.forbidden,
      DisconnectReason.unavailableService,
    ];

    if (noReconnectCodes.includes(statusCode)) {
      this.emit('logout', { reason, statusCode });
      return;
    }

    this.reconnectAttempts++;

    if (this.reconnectAttempts > this.maxReconnectAttempts) {
      console.error('[DiabloCore] Max reconnect attempts reached');
      this.emit('maxReconnect', { attempts: this.reconnectAttempts });
      return;
    }

    // Exponential backoff: 1s → 2s → 4s → 8s → ... → 60s max
    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.maxReconnectDelay
    );

    console.log(`[DiabloCore] Reconnecting in ${delay / 1000}s (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connect().catch(err => {
        console.error('[DiabloCore] Reconnect failed:', err);
      });
    }, delay);
  }

  // ── Watchdog — مراقبة الاستجابة كل 2 دقيقة ──
  private startWatchdog() {
    this.stopWatchdog();
    this.watchdog = setTimeout(() => {
      if (!this.isOpen && this.sock) {
        console.warn('[DiabloCore] Watchdog: Connection not responding');
        this.forceReconnect();
      }
    }, 120000);
  }

  private stopWatchdog() {
    if (this.watchdog) {
      clearTimeout(this.watchdog);
      this.watchdog = null;
    }
  }

  // ── Health Check — فحص دوري كل دقيقة ──
  private startHealthCheck() {
    this.stopHealthCheck();
    this.healthCheck = setInterval(() => {
      if (!this.isOpen && this.sock) {
        console.warn('[DiabloCore] Health check: Connection lost');
        this.forceReconnect();
      }
    }, 60000);
  }

  private stopHealthCheck() {
    if (this.healthCheck) {
      clearInterval(this.healthCheck);
      this.healthCheck = null;
    }
  }

  // ── إعادة اتصال قسرية ──
  async forceReconnect() {
    console.log('[DiabloCore] Force reconnecting...');
    try {
      if (this.sock) await this.sock.end(undefined);
      this.sock = null;
    } catch (e) {}
    this.isOpen = false;
    this.reconnectAttempts = 0;
    this.reconnectDelay = 1000;
    await this.connect();
  }

  // ── إرسال رسالة مع retry (3 محاولات) ──
  async sendMessage(jid: string, content: AnyMessageContent, options: any = {}) {
    if (!this.sock || !this.isOpen) throw new Error('Not connected');
    const maxRetries = 3;
    let lastError;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await this.sock.sendMessage(jid, content, options);
      } catch (error) {
        lastError = error;
        if (i < maxRetries - 1) await delay(1000 * (i + 1));
      }
    }
    throw lastError;
  }

  // ── إيقاف الاتصال ──
  async disconnect() {
    this.stopWatchdog();
    this.stopHealthCheck();
    if (this.sock) {
      try { await this.sock.end(undefined); } catch (e) {}
      this.sock = null;
    }
    this.isOpen = false;
  }

  // ── الحصول على حالة البوت ──
  getStatus(): ConnectionStatus {
    return {
      connected: this.isOpen,
      reconnectAttempts: this.reconnectAttempts,
      messageStoreSize: this.messageStore.size,
      uptime: this.isOpen ? process.uptime() : 0,
      lastDisconnect: this.lastDisconnect,
    };
  }
      }
