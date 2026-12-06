// ═════════════════════════════════════════════════════════════
// ☬ DIABLO BAILEYS — بروتوكول Meta AI Rich Response
// جداول + أكواد + صور + قوائم في رسالة واحدة
// ═════════════════════════════════════════════════════════════

import type { WASocket } from '@whiskeysockets/baileys';
import type { RichResponseOptions } from '../types/index.js';

/**
 * يرسل رسالة غنية (جدول، كود، نص، صورة...)
 * تبدو وكأنها من Meta AI الرسمي
 */
export async function sendRichResponse(
  sock: WASocket,
  jid: string,
  options: RichResponseOptions
): Promise<void> {
  const submessages: any[] = [];

  // 1) النص العادي
  if (options.text) {
    submessages.push({
      messageType: 2,
      messageText: options.text,
    });
  }

  // 2) الجدول
  if (options.table) {
    const rows = options.table.rows.map((row, i) => ({
      isHeading: i === 0,
      items: row,
    }));
    submessages.push({
      messageType: 4,
      tableMetadata: {
        title: options.table.title || '',
        subtitle: options.table.subtitle || '',
        rows,
      },
    });
  }

  // 3) الكود البرمجي
  if (options.code) {
    submessages.push({
      messageType: 5,
      codeMetadata: {
        codeLanguage: options.code.language || 'text',
        codeBlocks: options.code.blocks.map(b => ({
          highlightType: b.highlightType || 1,
          codeContent: b.code,
        })),
      },
    });
  }

  // 4) الصورة
  if (options.image) {
    submessages.push({
      messageType: 3,
      imageMetadata: {
        imageUrl: options.image,
      },
    });
  }

  // 5) القائمة
  if (options.list) {
    submessages.push({
      messageType: 6,
      listMetadata: {
        title: options.list.title,
        sections: options.list.sections.map(s => ({
          title: s.title,
          rows: s.rows.map(r => ({
            title: r.title,
            description: r.description || '',
            id: r.id,
          })),
        })),
      },
    });
  }

  // بناء الرسالة الكاملة
  const msg = {
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          submessages,
          contextInfo: {
            isForwarded: options.forwarded !== false,
            forwardingScore: 1,
            forwardOrigin: 4,
            forwardedAiBotMessageInfo: {
              botJid: options.botJid || '0@bot',
            },
          },
        },
      },
    },
  };

  return sock.relayMessage(jid, msg, {
    messageId: sock.generateMessageTag(),
  });
}

/**
 * إرسال جدول فقط (اختصار)
 */
export async function sendTable(
  sock: WASocket,
  jid: string,
  title: string,
  rows: string[][],
  subtitle?: string
): Promise<void> {
  return sendRichResponse(sock, jid, {
    table: { title, subtitle, rows },
  });
}

/**
 * إرسال كود برمجي فقط (اختصار)
 */
export async function sendCode(
  sock: WASocket,
  jid: string,
  language: string,
  code: string,
  text?: string
): Promise<void> {
  return sendRichResponse(sock, jid, {
    text,
    code: {
      language,
      blocks: [{ code, highlightType: 1 }],
    },
  });
}

/**
 * إرسال نص + صورة (اختصار)
 */
export async function sendTextWithImage(
  sock: WASocket,
  jid: string,
  text: string,
  imageUrl: string
): Promise<void> {
  return sendRichResponse(sock, jid, {
    text,
    image: imageUrl,
  });
}
