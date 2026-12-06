// ═════════════════════════════════════════════════════════════
// ☬ DIABLO BAILEYS — أنواع TypeScript الكاملة
// ═════════════════════════════════════════════════════════════

import type { WASocket, WAMessage, AnyMessageContent } from '@whiskeysockets/baileys';

// ── تكوين نواة الاتصال ──
export interface DiabloConfig {
  sessionPath?: string;
  browser?: [string, string, string];
  logLevel?: 'silent' | 'error' | 'warn' | 'info' | 'debug';
  keepAliveMs?: number;
  connectTimeoutMs?: number;
  maxReconnectAttempts?: number;
  markOnline?: boolean;
  syncHistory?: boolean;
}

// ── حالة الاتصال ──
export interface ConnectionStatus {
  connected: boolean;
  reconnectAttempts: number;
  messageStoreSize: number;
  uptime: number;
  lastDisconnect?: string;
}

// ── Rich Response (Meta AI) ──
export interface RichResponseOptions {
  text?: string;
  table?: {
    title?: string;
    subtitle?: string;
    rows: string[][];
  };
  code?: {
    language?: string;
    blocks: Array<{
      code: string;
      highlightType?: 1 | 2 | 3;
    }>;
  };
  image?: string;
  list?: {
    title: string;
    sections: Array<{
      title: string;
      rows: Array<{
        title: string;
        description?: string;
        id: string;
      }>;
    }>;
  };
  weather?: any;
  searchResults?: any;
  botJid?: string;
  forwarded?: boolean;
}

// ── Native Flow المتقدم ──
export interface NativeFlowOptions {
  text?: string;
  footer?: string;
  image?: string;
  quoted?: WAMessage;
  quickReplies?: Array<{ id?: string; text: string }>;
  ctaUrl?: { text: string; url: string; useWebview?: boolean };
  ctaCopy?: { text: string; code: string };
  singleSelect?: {
    title: string;
    sections: Array<{
      title: string;
      rows: Array<{
        title: string;
        description?: string;
        id: string;
      }>;
    }>;
  };
  formMessage?: any;
  paymentInfo?: any;
  reviewAndPay?: any;
}

// ── خدع بصرية ──
export interface AdReplyOptions {
  title: string;
  body?: string;
  thumbnailUrl?: string;
  sourceUrl?: string;
  mediaType?: 1 | 2;
  renderLargerThumbnail?: boolean;
}

export interface OrderOptions {
  orderId: string;
  orderTitle: string;
  itemCount: number;
  message?: string;
  sellerJid: string;
  token?: string;
  totalAmount1000: number;
  totalCurrencyCode?: string;
}

export interface ProductOptions {
  productId: string;
  title: string;
  description?: string;
  currencyCode: string;
  priceAmount1000: number;
  retailerId?: string;
  url?: string;
  businessOwnerJid: string;
  productImage?: any;
}

// ── ملصقات صوتية ──
export interface VoiceStickerOptions {
  audioBuffer: Buffer;
  duration?: number;
  ptt?: boolean;
}

// ── HTML Primitives (مثل هيرو) ──
export interface HtmlPrimitiveOptions {
  html: string;
  trustedSources?: string[];
  layout?: 'Single' | 'Grid' | 'Carousel' | 'HScroll';
}

// ── رسائل مجدولة ──
export interface ScheduledMessageOptions {
  message: AnyMessageContent;
  scheduledTimestamp: number;
}

// ── تصدير أنواع Baileys الأساسية ──
export type { WASocket, WAMessage, AnyMessageContent };
