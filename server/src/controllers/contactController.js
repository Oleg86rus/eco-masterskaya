const { notifyAll, formatContactText } = require("../services/notify");
const { isValidPhone } = require("../lib/phone");
const { hasPersonalDataConsent, consentRecord } = require("../lib/consent");
const ContactRequest = require("../models/ContactRequest");

const DEFAULT_CONTACT_MESSAGE = "прошу перезвонить для уточнения заказа.";

function letterCount(name) {
  return (String(name || "").match(/[A-Za-zА-Яа-яЁё]/g) || []).length;
}

async function submitContact(req, res) {
  try {
    const { name, phone, email, message } = req.body;
    const trimmedName = String(name || "").trim();
    if (!trimmedName || !phone) {
      return res.status(400).json({ message: "Укажите имя и телефон" });
    }
    if (letterCount(trimmedName) < 3) {
      return res.status(400).json({ message: "Имя должно содержать не менее 3 букв" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: "Укажите телефон в формате +7 900 000-00-00" });
    }
    if (!hasPersonalDataConsent(req.body)) {
      return res.status(400).json({ message: "Нужно отдельное согласие на обработку персональных данных" });
    }

    const trimmedMessage = String(message || "").trim() || DEFAULT_CONTACT_MESSAGE;
    await ContactRequest.create({
      name: trimmedName,
      phone,
      email: String(email || "").trim(),
      message: trimmedMessage,
      ...consentRecord(),
    });

    const text = formatContactText({
      name: trimmedName,
      phone,
      email,
      message: trimmedMessage,
    });
    const results = await notifyAll(text);
    const sent = results.filter((r) => r.ok);
    const skipped = results.filter((r) => r.skipped);

    res.status(201).json({
      ok: true,
      notified: sent.length > 0,
      channels: results,
      message:
        sent.length > 0
          ? `Заявка отправлена (${sent.map((s) => s.channel).join(", ")})`
          : skipped.length === results.length
            ? "Заявка принята (мессенджеры не настроены в .env)"
            : "Заявка принята, но уведомление не доставлено",
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = { submitContact };
