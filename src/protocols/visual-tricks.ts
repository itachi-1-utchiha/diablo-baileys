// ═════════════════════════════════════════════════════════════
// ☬ DIABLO BAILEYS — الخدع البصرية الاحترافية
// Newsletter • AdReply • Order • Product • DocumentWithCaption
// ═════════════════════════════════════════════════════════════

import type { WASocket, WAMessage } from '@whiskeysockets/baileys';
import type { AdReplyOptions, OrderOptions, ProductOptions } from '../types/index.js';

// ═════════════════════════════════════════════════════════════
// 🔥 1. Newsletter Context — خدعة القناة الرسمية
// تجعل الرسالة تبدو وكأنها مُعادة توجيه من قناة واتساب رسمية
// ═════════════════════════════════════════════════════════════
export function buildNewsletterContext(
  newsletterJid: string,
  newsletterName: string,
  serverMessageId: number = -1
) {
  return {
    isForwarded: true,
    forwardingScore: 999,
    forwardedNewsletterMessageInfo: {
      newsletterJid,
      newsletterName,
      serverMessageId,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 2. Ad Reply Context — خدعة الإعلان الفخم
// بطاقة إعلان مع صورة مصغرة ورابط (مثل روابط المعاينة)
// ═════════════════════════════════════════════════════════════
export function buildAdReplyContext(options: AdReplyOptions) {
  return {
    externalAdReply: {
      title: options.title,
      body: options.body || '',
      thumbnailUrl: options.thumbnailUrl,
      sourceUrl: options.sourceUrl,
      mediaType: options.mediaType || 1,
      renderLargerThumbnail: options.renderLargerThumbnail ?? true,
      showAdAttribution: false,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 3. Order Message — بطاقة طلب/فاتورة احترافية
// تبدو كرسالة طلب من متجر (مثل طلبات الطعام)
// ═════════════════════════════════════════════════════════════
export function buildOrderMessage(options: OrderOptions) {
  return {
    orderMessage: {
      orderId: options.orderId,
      orderTitle: options.orderTitle,
      itemCount: options.itemCount,
      status: 1,
      surface: 1,
      message: options.message || '',
      sellerJid: options.sellerJid,
      token: options.token || '',
      totalAmount1000: options.totalAmount1000,
      totalCurrencyCode: options.totalCurrencyCode || 'USD',
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 4. Product Message — بطاقة منتج من كتالوج
// ═════════════════════════════════════════════════════════════
export function buildProductMessage(options: ProductOptions) {
  return {
    productMessage: {
      businessOwnerJid: options.businessOwnerJid,
      body: options.description || '',
      footer: '',
      product: {
        productId: options.productId,
        title: options.title,
        description: options.description || '',
        currencyCode: options.currencyCode,
        priceAmount1000: options.priceAmount1000,
        retailerId: options.retailerId || '',
        url: options.url || '',
        productImage: options.productImage || null,
      },
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 5. Document With Caption — ملف مع نص (بدون thumbnail)
// ═════════════════════════════════════════════════════════════
export function buildDocumentWithCaption(
  document: Buffer | { url: string },
  options: {
    caption?: string;
    mimetype?: string;
    fileName?: string;
    fileLength?: string;
    quoted?: WAMessage;
  } = {}
) {
  return {
    documentWithCaptionMessage: {
      message: {
        documentMessage: {
          url: typeof document === 'string' ? document : undefined,
          mimetype: options.mimetype || 'application/octet-stream',
          fileName: options.fileName || 'file',
          fileLength: options.fileLength || '665666646645000',
          caption: options.caption || '',
        },
      },
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 6. Location Message — موقع ثابت
// ═════════════════════════════════════════════════════════════
export function buildLocationMessage(options: {
  latitude: number;
  longitude: number;
  name?: string;
  address?: string;
}) {
  return {
    locationMessage: {
      degreesLatitude: options.latitude,
      degreesLongitude: options.longitude,
      name: options.name || '',
      address: options.address || '',
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 7. Live Location — موقع حي متحرك
// ═════════════════════════════════════════════════════════════
export function buildLiveLocationMessage(options: {
  latitude: number;
  longitude: number;
  accuracyInMeters?: number;
  speedInMps?: number;
  caption?: string;
  sequenceNumber?: number;
}) {
  return {
    liveLocationMessage: {
      degreesLatitude: options.latitude,
      degreesLongitude: options.longitude,
      accuracyInMeters: options.accuracyInMeters || 50,
      speedInMps: options.speedInMps || 0,
      caption: options.caption || '',
      sequenceNumber: options.sequenceNumber || 1,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 8. Contact Message — بطاقة جهة اتصال (vCard)
// ═════════════════════════════════════════════════════════════
export function buildContactMessage(options: {
  displayName: string;
  phoneNumber: string;
  org?: string;
  email?: string;
}) {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${options.displayName}`,
    options.org ? `ORG:${options.org}` : '',
    `TEL;type=CELL;type=VOICE;waid=${options.phoneNumber.replace(/\D/g, '')}:+${options.phoneNumber.replace(/\D/g, '')}`,
    options.email ? `EMAIL:${options.email}` : '',
    'END:VCARD',
  ].filter(Boolean).join('\n');

  return {
    contactMessage: {
      displayName: options.displayName,
      vcard,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 9. Contacts Array — مصفوفة جهات اتصال
// ═════════════════════════════════════════════════════════════
export function buildContactsArrayMessage(contacts: Array<{
  displayName: string;
  phoneNumber: string;
}>) {
  return {
    contactsArrayMessage: {
      displayName: `${contacts.length} contacts`,
      contacts: contacts.map(c => ({
        displayName: c.displayName,
        vcard: [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${c.displayName}`,
          `TEL;type=CELL;waid=${c.phoneNumber.replace(/\D/g, '')}:+${c.phoneNumber.replace(/\D/g, '')}`,
          'END:VCARD',
        ].join('\n'),
      })),
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 10. Group Invite Message — دعوة مجموعة
// ═════════════════════════════════════════════════════════════
export function buildGroupInviteMessage(options: {
  groupJid: string;
  inviteCode: string;
  groupName: string;
  caption?: string;
  inviteExpiration?: number;
}) {
  return {
    groupInviteMessage: {
      groupJid: options.groupJid,
      inviteCode: options.inviteCode,
      inviteExpiration: options.inviteExpiration || Math.floor(Date.now() / 1000) + 86400,
      groupName: options.groupName,
      caption: options.caption || '',
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 11. Newsletter Admin Invite — دعوة مشرف قناة
// ═════════════════════════════════════════════════════════════
export function buildNewsletterAdminInviteMessage(options: {
  newsletterJid: string;
  newsletterName: string;
  caption?: string;
  inviteExpiration?: number;
}) {
  return {
    newsletterAdminInviteMessage: {
      newsletterJid: options.newsletterJid,
      newsletterName: options.newsletterName,
      caption: options.caption || '',
      inviteExpiration: options.inviteExpiration || Math.floor(Date.now() / 1000) + 7 * 86400,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 12. Request Phone Number — طلب رقم الهاتف
// ═════════════════════════════════════════════════════════════
export function buildRequestPhoneNumberMessage() {
  return {
    requestPhoneNumberMessage: {},
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 13. Ephemeral Setting — رسائل مختفية
// ═════════════════════════════════════════════════════════════
export function buildEphemeralSetting(seconds: number) {
  return {
    protocolMessage: {
      type: 15, // EPHEMERAL_SETTING
      ephemeralExpiration: seconds,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 14. View Once — تُرى مرة واحدة
// ═════════════════════════════════════════════════════════════
export function buildViewOnceMessage(message: any) {
  return {
    viewOnceMessage: {
      message,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 15. Ephemeral Message — رسالة مؤقتة
// ═════════════════════════════════════════════════════════════
export function buildEphemeralMessage(message: any, expiration: number) {
  return {
    ephemeralMessage: {
      message,
      expiration,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 16. Scheduled Message — رسالة مجدولة
// ═════════════════════════════════════════════════════════════
export function buildScheduledMessage(message: any, scheduledTimestamp: number) {
  return {
    scheduledMessage: {
      message,
      scheduledTimestamp,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 17. Group Status Message V2 — حالة مجموعة
// ═════════════════════════════════════════════════════════════
export function buildGroupStatusMessageV2(message: any) {
  return {
    groupStatusMessageV2: {
      message,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 18. Device Sent Message — رسالة جهاز متعدد
// ═════════════════════════════════════════════════════════════
export function buildDeviceSentMessage(message: any) {
  return {
    deviceSentMessage: {
      destinationJid: '',
      message,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 19. Poll Creation — استطلاع رأي
// ═════════════════════════════════════════════════════════════
export function buildPollMessage(options: {
  name: string;
  values: string[];
  selectableCount?: number;
}) {
  return {
    pollCreationMessage: {
      name: options.name,
      options: options.values.map(v => ({ optionName: v })),
      selectableOptionsCount: options.selectableCount || 1,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 20. Reaction — تفاعل إيموجي
// ═════════════════════════════════════════════════════════════
export function buildReactionMessage(options: {
  text: string;
  key: {
    remoteJid: string;
    fromMe: boolean;
    id: string;
  };
}) {
  return {
    reactionMessage: {
      text: options.text,
      key: options.key,
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 21. Edit Message — تعديل رسالة
// ═════════════════════════════════════════════════════════════
export function buildEditMessage(options: {
  text: string;
  key: {
    remoteJid: string;
    fromMe: boolean;
    id: string;
  };
}) {
  return {
    protocolMessage: {
      key: options.key,
      type: 14, // MESSAGE_EDIT
      editedMessage: {
        extendedTextMessage: {
          text: options.text,
        },
      },
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 22. Pin Message — تثبيت رسالة
// ═════════════════════════════════════════════════════════════
export function buildPinMessage(key: {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}) {
  return {
    protocolMessage: {
      key,
      type: 15, // PIN
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 23. Unpin Message — إلغاء تثبيت
// ═════════════════════════════════════════════════════════════
export function buildUnpinMessage(key: {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}) {
  return {
    protocolMessage: {
      key,
      type: 16, // UNPIN
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 24. Keep In Chat — حفظ في المحادثة
// ═════════════════════════════════════════════════════════════
export function buildKeepInChatMessage(key: {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}) {
  return {
    protocolMessage: {
      key,
      type: 17, // KEEP_IN_CHAT
    },
  };
}

// ═════════════════════════════════════════════════════════════
// 🔥 25. Revoke Message — حذف رسالة
// ═════════════════════════════════════════════════════════════
export function buildRevokeMessage(key: {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}) {
  return {
    protocolMessage: {
      key,
      type: 0, // REVOKE
    },
  };
    }
