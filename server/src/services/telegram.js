/**
 * Уведомления в Telegram.
 * Настройка в .env:
 *   TELEGRAM_BOT_TOKEN=...
 *   TELEGRAM_CHAT_ID=...   (id чата или группы)
 *
 * Как получить:
 * 1. @BotFather → /newbot → скопировать token
 * 2. Написать боту любое сообщение
 * 3. Открыть https://api.telegram.org/bot<TOKEN>/getUpdates
 *    и взять chat.id
 */

async function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn("[telegram] TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID не заданы — уведомление пропущено");
    return { ok: false, skipped: true };
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  const data = await res.json();
  if (!data.ok) {
    console.error("[telegram] error:", data);
    return { ok: false, error: data.description };
  }
  return { ok: true };
}

function formatOrderMessage(order) {
  const lines = [
    `<b>🛒 Новая заявка ${order.orderNumber || order._id}</b>`,
    ``,
    `<b>Клиент:</b> ${escapeHtml(order.customerName)}`,
    `<b>Телефон:</b> ${escapeHtml(order.customerPhone)}`,
  ];
  if (order.customerEmail) lines.push(`<b>Email:</b> ${escapeHtml(order.customerEmail)}`);
  lines.push(``);
  lines.push(`<b>Состав:</b>`);
  for (const item of order.items || []) {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
    lines.push(
      `• ${escapeHtml(item.name)}${escapeHtml(variant)} × ${item.quantity} — ${item.price * item.quantity} ₽`
    );
  }
  lines.push(``);
  lines.push(`<b>Итого:</b> ${order.total} ₽`);
  if (order.comment) {
    lines.push(``);
    lines.push(`<b>Комментарий:</b> ${escapeHtml(order.comment)}`);
  }
  return lines.join("\n");
}

function formatContactMessage(payload) {
  return [
    `<b>✉️ Сообщение с сайта</b>`,
    ``,
    `<b>Имя:</b> ${escapeHtml(payload.name || "—")}`,
    `<b>Телефон:</b> ${escapeHtml(payload.phone || "—")}`,
    payload.email ? `<b>Email:</b> ${escapeHtml(payload.email)}` : null,
    ``,
    `<b>Сообщение:</b>`,
    escapeHtml(payload.message || "—"),
  ]
    .filter(Boolean)
    .join("\n");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

module.exports = {
  sendTelegramMessage,
  formatOrderMessage,
  formatContactMessage,
};
