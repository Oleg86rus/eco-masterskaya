const { notifyAll, formatContactText } = require("../services/notify");
const { isValidPhone } = require("../lib/phone");
const { sendError } = require("../lib/http");
const { clip } = require("../lib/orderView");

const DEFAULT_CONTACT_MESSAGE = "прошу перезвонить для уточнения заказа.";

function letterCount(name) {
  return (String(name || "").match(/[A-Za-zА-Яа-яЁё]/g) || []).length;
}

async function submitContact(req, res) {
  try {
    const trimmedName = clip(req.body.name, 80);
    const phone = String(req.body.phone || "").trim().slice(0, 32);
    const email = clip(req.body.email, 120);
    const message = clip(req.body.message, 2000) || DEFAULT_CONTACT_MESSAGE;
    if (!trimmedName || !phone) {
      return res.status(400).json({ message: "Укажите имя и телефон" });
    }
    if (letterCount(trimmedName) < 3) {
      return res.status(400).json({ message: "Имя должно содержать не менее 3 букв" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: "Укажите телефон в формате +7 900 000-00-00" });
    }

    const text = formatContactText({
      name: trimmedName,
      phone,
      email,
      message,
    });
    const results = await notifyAll(text);
    const sent = results.filter((r) => r.ok);
    const skipped = results.filter((r) => r.skipped);

    res.status(201).json({
      ok: true,
      notified: sent.length > 0,
      message:
        sent.length > 0
          ? "Заявка отправлена"
          : skipped.length === results.length
            ? "Заявка принята"
            : "Заявка принята, но уведомление не доставлено",
    });
  } catch (e) {
    sendError(res, e, "Не удалось отправить заявку");
  }
}

module.exports = { submitContact };
