// ═════════════════════════════════════════════════════════════
// ☬ DIABLO BAILEYS — Native Flow المتقدم (كل أنواع الأزرار)
// quick_reply • cta_url • cta_copy • single_select
// payment_info • review_and_pay • form_message • mixed flow
// ═════════════════════════════════════════════════════════════

import type { WASocket, WAMessage } from '@whiskeysockets/baileys';
import type { NativeFlowOptions } from '../types/index.js';

// ── بناء زر واحد ──
function buildButton(name: string, params: any) {
  return { name, buttonParamsJson: JSON.stringify(params) };
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendNativeFlow — الدالة الرئيسية الشاملة
// ═════════════════════════════════════════════════════════════
export async function sendNativeFlow(
  sock: WASocket,
  jid: string,
  options: NativeFlowOptions
): Promise<WAMessage | undefined> {
  const buttons: any[] = [];

  // 1) أزرار الرد السريع (quick_reply)
  if (options.quickReplies?.length) {
    options.quickReplies.forEach((btn, i) => {
      buttons.push(buildButton('quick_reply', {
        display_text: btn.text,
        id: btn.id || `btn_${i}`,
      }));
    });
  }

  // 2) زر الرابط — مع دعم Webview (فتح داخل واتساب!)
  if (options.ctaUrl) {
    buttons.push(buildButton('cta_url', {
      display_text: options.ctaUrl.text,
      url: options.ctaUrl.url,
      merchant_url: options.ctaUrl.url,
      ...(options.ctaUrl.useWebview ? { use_webview: true } : {}),
    }));
  }

  // 3) زر النسخ (cta_copy)
  if (options.ctaCopy) {
    buttons.push(buildButton('cta_copy', {
      display_text: options.ctaCopy.text,
      copy_code: options.ctaCopy.code,
    }));
  }

  // 4) القائمة المنسدلة (single_select)
  if (options.singleSelect) {
    buttons.push(buildButton('single_select', {
      title: options.singleSelect.title,
      sections: options.singleSelect.sections.map(s => ({
        title: s.title,
        rows: s.rows.map(r => ({
          title: r.title,
          description: r.description || '',
          id: r.id,
        })),
      })),
    }));
  }

  // 5) بطاقة دفع PIX (payment_info)
  if (options.paymentInfo) {
    buttons.push(buildButton('payment_info', options.paymentInfo));
  }

  // 6) بطاقة مراجعة ودفع (review_and_pay)
  if (options.reviewAndPay) {
    buttons.push(buildButton('review_and_pay', options.reviewAndPay));
  }

  // 7) نموذج متعدد الخطوات (form_message)
  if (options.formMessage) {
    buttons.push(buildButton('form_message', options.formMessage));
  }

  // ── بناء الرسالة ──
  const content: any = {
    text: options.text || '',
    footer: options.footer || '',
  };

  if (buttons.length > 0) {
    content.buttons = buttons;
  }

  if (options.image) {
    content.image = { url: options.image };
  }

  return sock.sendMessage(jid, content, {
    quoted: options.quoted,
  });
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendMenu — منيو بتصميم هيرو (مربع جنب مربع)
// خدعة: زرّا cta_url قصيران (📢 + 🌐) يظهران في نفس الصف،
// ثم single_select بعنوان null (شبه مخفي) يفتح القائمة
// ═════════════════════════════════════════════════════════════
export interface MenuOptions {
  caption: string;
  channelUrl?: string;
  webUrl?: string;
  sections: Array<{
    title?: string;
    rows: Array<{
      title: string;
      description?: string;
      id: string;
    }>;
  }>;
  highlightLabel?: string;
  thumbnail?: Buffer;
  fileName?: string;
  mentions?: string[];
  quoted?: WAMessage;
}

export async function sendMenu(
  sock: WASocket,
  jid: string,
  opts: MenuOptions
): Promise<void> {
  const buttons: any[] = [];

  // 📢 زر القناة (قصير = مربع)
  if (opts.channelUrl) {
    buttons.push(buildButton('cta_url', {
      display_text: '📢',
      url: opts.channelUrl,
    }));
  }

  // 🌐 زر الويب (قصير = مربع جنب الأول!)
  if (opts.webUrl) {
    buttons.push(buildButton('cta_url', {
      display_text: '🌐',
      url: opts.webUrl,
    }));
  }

  // القائمة المنسدلة بعنوان null (شبه مخفية — مثل هيرو)
  buttons.push(buildButton('single_select', {
    title: '\u0000',
    sections: [{
      title: opts.highlightLabel || '✦ SHOW ALL MENU',
      rows: opts.sections.flatMap(s => s.rows),
    }],
  }));

  const content: any = {
    text: opts.caption,
    buttons,
  };

  if (opts.mentions) content.mentions = opts.mentions;

  await sock.sendMessage(jid, content, { quoted: opts.quoted });
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendWebview — فتح صفحة HTML داخل واتساب (مثل مشغل TV!)
// ═════════════════════════════════════════════════════════════
export async function sendWebview(
  sock: WASocket,
  jid: string,
  options: {
    text?: string;
    buttonLabel: string;
    url: string;
    footer?: string;
    quoted?: WAMessage;
  }
): Promise<WAMessage | undefined> {
  return sock.sendMessage(jid, {
    text: options.text || '📱 اضغط لفتح الصفحة داخل واتساب:',
    footer: options.footer || '☬ DIABLO • WEBVIEW',
    buttons: [buildButton('cta_url', {
      display_text: options.buttonLabel,
      url: options.url,
      use_webview: true,
    })],
  }, { quoted: options.quoted });
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendPayment — بطاقة دفع (PIX / Checkout)
// ═════════════════════════════════════════════════════════════
export async function sendPayment(
  sock: WASocket,
  jid: string,
  options: {
    currency?: string;
    amount: number;          // القيمة الفعلية (مثال: 10.50)
    merchantName: string;
    key?: string;            // مفتاح PIX
    keyType?: 'EVP' | 'EMAIL' | 'PHONE' | 'CPF' | 'CNPJ';
    referenceId?: string;
    text?: string;
    footer?: string;
    quoted?: WAMessage;
  }
): Promise<WAMessage | undefined> {
  const value = Math.round(options.amount * 100); // تحويل لوحدات صغيرة

  return sock.sendMessage(jid, {
    text: options.text || '💳 *بطاقة الدفع*',
    footer: options.footer || '☬ DIABLO • PAYMENTS',
    buttons: [buildButton('payment_info', {
      currency: options.currency || 'BRL',
      total_amount: { value, offset: 100 },
      reference_id: options.referenceId || `PAY${Date.now()}`,
      type: 'physical-goods',
      order: {
        status: 'pending',
        subtotal: { value, offset: 100 },
        order_type: 'ORDER',
        items: [{
          name: 'Payment',
          amount: { value, offset: 100 },
          quantity: 1,
        }],
      },
      payment_settings: [{
        type: 'pix_static_code',
        pix_static_code: {
          merchant_name: options.merchantName,
          key: options.key || '',
          key_type: options.keyType || 'EMAIL',
        },
      }],
      share_payment_status: false,
      is_soft_deleted: false,
    })],
  }, { quoted: options.quoted });
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendForm — نموذج متعدد الخطوات (Android فقط!)
// ═════════════════════════════════════════════════════════════
export async function sendForm(
  sock: WASocket,
  jid: string,
  options: {
    text?: string;
    footer?: string;
    title: string;
    fields: Array<{
      label: string;
      type: 'text' | 'number' | 'phone' | 'email';
      required?: boolean;
      placeholder?: string;
    }>;
    submitLabel?: string;
    id: string;
    quoted?: WAMessage;
  }
): Promise<WAMessage | undefined> {
  const params: any = {
    title: options.title,
    id: options.id,
    form_type: 'form',
    form: {
      id: options.id,
      title: options.title,
      fields: options.fields.map((f, i) => ({
        label: f.label,
        type: f.type,
        required: f.required || false,
        placeholder: f.placeholder || '',
        id: `${options.id}_f${i}`,
      })),
      submit: {
        label: options.submitLabel || 'Submit',
        id: `${options.id}_submit`,
      },
    },
  };

  return sock.sendMessage(jid, {
    text: options.text || '📋 *املأ النموذج:*',
    footer: options.footer || '☬ DIABLO • FORM',
    buttons: [buildButton('form_message', params)],
  }, { quoted: options.quoted });
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendButtons — أزرار قديمة (حتى 3 أزرار، بسيطة)
// ═════════════════════════════════════════════════════════════
export async function sendButtons(
  sock: WASocket,
  jid: string,
  options: {
    text: string;
    footer?: string;
    buttons: Array<{ buttonId: string; buttonText: string }>;
    quoted?: WAMessage;
  }
): Promise<WAMessage | undefined> {
  return sock.sendMessage(jid, {
    text: options.text,
    footer: options.footer || '',
    buttons: options.buttons.slice(0, 3).map(b => ({
      buttonId: b.buttonId,
      buttonText: { displayText: b.buttonText },
      type: 1,
    })),
  }, { quoted: options.quoted });
}

// ═════════════════════════════════════════════════════════════
// 🔥 sendList — قائمة منسدلة قديمة (توافق أوسع)
// ═════════════════════════════════════════════════════════════
export async function sendList(
  sock: WASocket,
  jid: string,
  options: {
    title: string;
    text: string;
    buttonText: string;
    footer?: string;
    sections: Array<{
      title: string;
      rows: Array<{ rowId: string; title: string; description?: string }>;
    }>;
    quoted?: WAMessage;
  }
): Promise<WAMessage | undefined> {
  return sock.sendMessage(jid, {
    text: options.text,
    footer: options.footer || '',
    title: options.title,
    buttonParamsJson: JSON.stringify({
      sections: options.sections.map(s => ({
        title: s.title,
        rows: s.rows.map(r => ({
          row_id: r.rowId,
          title: r.title,
          description: r.description || '',
        })),
      })),
      list_type: 1,
      button_text: options.buttonText,
    }),
  }, { quoted: options.quoted });
                          }
