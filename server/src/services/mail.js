const nodemailer = require("nodemailer");

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
}

async function sendPasswordResetEmail(to, resetUrl) {
  if (!smtpConfigured()) {
    return { sent: false, reason: "smtp_not_configured" };
  }
  const transport = createTransport();
  await transport.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: "Восстановление пароля — Эко-мастерская",
    text:
      `Чтобы задать новый пароль, откройте ссылку:\n${resetUrl}\n\n` +
      "Ссылка действует 1 час. Если вы не запрашивали восстановление, просто проигнорируйте это письмо.",
    html:
      `<p>Чтобы задать новый пароль, откройте ссылку:</p>` +
      `<p><a href="${resetUrl}">${resetUrl}</a></p>` +
      `<p>Ссылка действует 1 час. Если вы не запрашивали восстановление, просто проигнорируйте это письмо.</p>`,
  });
  return { sent: true };
}

module.exports = { sendPasswordResetEmail, smtpConfigured };
