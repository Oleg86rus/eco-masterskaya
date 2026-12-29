/**
 * Уведомления: Telegram + MAX
 *
 * MAX API (platform-api2.max.ru) использует сертификаты НУЦ Минцифры.
 * Запускайте сервер так:
 *   NODE_EXTRA_CA_CERTS=./certs/russian_trusted_ca_bundle.pem npm run dev
 * (это уже прописано в package.json scripts)
 */

async function sendTelegram(textPlain) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, skipped: true, channel: "telegram" };

  const text = textPlain
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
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
      console.error("[telegram]", data);
      return { ok: false, channel: "telegram", error: data.description };
    }
    return { ok: true, channel: "telegram" };
  } catch (e) {
    console.error("[telegram] fetch failed:", e.message);
    return { ok: false, channel: "telegram", error: e.message };
  }
}

async function sendMax(textPlain) {
  const token = (process.env.MAX_BOT_TOKEN || "").trim();
  const chatId = (process.env.MAX_CHAT_ID || "").trim();
  const userId = (process.env.MAX_USER_ID || "").trim();

  if (!token || (!chatId && !userId)) {
    return { ok: false, skipped: true, channel: "max" };
  }

  const params = new URLSearchParams();
  if (chatId) params.set("chat_id", chatId);
  else params.set("user_id", userId);

  const url = `https://platform-api2.max.ru/messages?${params.toString()}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: textPlain }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("[max]", res.status, data);
      return {
        ok: false,
        channel: "max",
        error: data.message || data.description || `HTTP ${res.status}`,
      };
    }
    return { ok: true, channel: "max" };
  } catch (e) {
    const msg = e.message || String(e);
    const cause = e.cause ? String(e.cause) : "";
    console.error("[max] fetch failed:", msg, cause);
    let hint = msg;
    if (/certificate|CERT|SSL|TLS|unable to verify/i.test(msg + cause)) {
      hint +=
        " | Нужен сертификат Минцифры. Запуск: NODE_EXTRA_CA_CERTS=./certs/russian_trusted_ca_bundle.pem npm run dev";
    }
    return { ok: false, channel: "max", error: hint };
  }
}

async function notifyAll(textPlain) {
  return Promise.all([sendTelegram(textPlain), sendMax(textPlain)]);
}

function formatOrderText(order) {
  const lines = [
    `🛒 Новая заявка ${order.orderNumber || order._id}`,
    ``,
    `Клиент: ${order.customerName}`,
    `Телефон: ${order.customerPhone}`,
  ];
  if (order.customerEmail) lines.push(`Email: ${order.customerEmail}`);
  lines.push(``, `Состав:`);
  for (const item of order.items || []) {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
    lines.push(
      `• ${item.name}${variant} × ${item.quantity} — ${item.price * item.quantity} ₽`
    );
  }
  if (order.discountPercent) {
    lines.push(``, `Сумма: ${order.subtotal || order.total} ₽`);
    lines.push(`Скидка клиента ${order.discountPercent}%: −${order.discountAmount || 0} ₽`);
  }
  lines.push(``, `Итого: ${order.total} ₽`);
  if (order.comment) lines.push(``, `Комментарий: ${order.comment}`);
  return lines.join("\n");
}

function formatContactText(payload) {
  return [
    `✉️ Сообщение с сайта`,
    ``,
    `Имя: ${payload.name || "—"}`,
    `Телефон: ${payload.phone || "—"}`,
    payload.email ? `Email: ${payload.email}` : null,
    ``,
    `Сообщение:`,
    payload.message || "—",
  ]
    .filter(Boolean)
    .join("\n");
}

module.exports = {
  notifyAll,
  sendTelegram,
  sendMax,
  formatOrderText,
  formatContactText,
};
