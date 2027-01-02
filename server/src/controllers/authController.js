const crypto = require("crypto");
const User = require("../models/User");
const { signToken } = require("../middleware/auth");
const { validatePassword, normalizeEmail, isValidEmail, validateRegisterName } = require("../lib/password");
const { isValidPhone, formatPhone, normalizePhone } = require("../lib/phone");
const { sendPasswordResetEmail } = require("../services/mail");
const { setSessionCookie, clearSessionCookie } = require("../lib/session");
const { sendError } = require("../lib/http");

const RESET_TTL_MS = 60 * 60 * 1000;
const GENERIC_RESET_MESSAGE =
  "Если аккаунт с таким email существует, мы отправили ссылку для восстановления пароля.";
const GENERIC_REGISTER_MESSAGE = "Не удалось зарегистрироваться. Проверьте данные или войдите.";

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function clientBaseUrl() {
  return (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")[0]
    .trim()
    .replace(/\/$/, "")
    .replaceAll("www.xn----8sbatwdlowicj0lrb.xn--p1ai", "www.эко-мастерская.рф")
    .replaceAll("xn----8sbatwdlowicj0lrb.xn--p1ai", "эко-мастерская.рф");
}

function issueSession(req, res, user, status = 200) {
  const token = signToken(user);
  setSessionCookie(res, token, req);
  res.status(status).json({ user: user.toPublic() });
}

async function register(req, res) {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;
    const name = String(req.body.name || "").trim();
    const phone = String(req.body.phone || "").trim();

    if (!email || !password || !name) {
      return res.status(400).json({ message: "Укажите имя, email и пароль" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Некорректный email" });
    }
    const nameError = validateRegisterName(name);
    if (nameError) return res.status(400).json({ message: nameError });
    if (phone && !isValidPhone(phone)) {
      return res.status(400).json({ message: "Укажите телефон в формате +7 900 000-00-00" });
    }
    const passwordError = validatePassword(password);
    if (passwordError) return res.status(400).json({ message: passwordError });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: GENERIC_REGISTER_MESSAGE });

    const user = await User.create({
      email,
      password,
      name,
      phone: phone ? formatPhone(normalizePhone(phone)) : "",
      role: "customer",
    });
    issueSession(req, res, user, 201);
  } catch (e) {
    if (e?.code === 11000) {
      return res.status(400).json({ message: GENERIC_REGISTER_MESSAGE });
    }
    sendError(res, e, "Не удалось зарегистрироваться");
  }
}

async function login(req, res) {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;
    if (!email || !password) {
      return res.status(400).json({ message: "Укажите email и пароль" });
    }
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Неверный email или пароль" });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "Аккаунт заблокирован" });
    }
    issueSession(req, res, user);
  } catch (e) {
    sendError(res, e, "Не удалось войти");
  }
}

async function me(req, res) {
  res.json({ user: req.user.toPublic() });
}

async function logout(req, res) {
  try {
    if (req.user) {
      await User.updateOne({ _id: req.user._id }, { $inc: { sessionVersion: 1 } });
    }
    clearSessionCookie(res, req);
    res.json({ message: "Вы вышли" });
  } catch (e) {
    clearSessionCookie(res, req);
    sendError(res, e, "Не удалось выйти");
  }
}

async function forgotPassword(req, res) {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ message: "Укажите корректный email" });
    }

    const user = await User.findOne({ email });
    const payload = { message: GENERIC_RESET_MESSAGE };

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      await User.updateOne(
        { _id: user._id },
        {
          passwordResetTokenHash: hashToken(rawToken),
          passwordResetExpires: new Date(Date.now() + RESET_TTL_MS),
        }
      );

      const resetUrl = `${clientBaseUrl()}/reset-password#token=${rawToken}`;
      try {
        const mail = await sendPasswordResetEmail(user.email, resetUrl);
        if (!mail.sent) {
          console.warn("[auth] SMTP не настроен, письмо восстановления не отправлено");
        }
      } catch (mailError) {
        console.error("[auth] не удалось отправить письмо восстановления:", mailError.message);
      }
    }

    res.json(payload);
  } catch (e) {
    sendError(res, e, "Не удалось начать восстановление пароля");
  }
}

async function resetPassword(req, res) {
  try {
    const token = String(req.body.token || "").trim();
    const password = req.body.password;
    if (!token) return res.status(400).json({ message: "Ссылка восстановления неполная" });
    const passwordError = validatePassword(password);
    if (passwordError) return res.status(400).json({ message: passwordError });

    const user = await User.findOne({
      passwordResetTokenHash: hashToken(token),
      passwordResetExpires: { $gt: new Date() },
    }).select("+password +passwordResetTokenHash +passwordResetExpires");

    if (!user || !user.isActive) {
      return res.status(400).json({ message: "Ссылка недействительна или устарела" });
    }

    user.password = password;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    user.sessionVersion = (Number(user.sessionVersion) || 0) + 1;
    await user.save();

    res.json({ message: "Пароль обновлён. Теперь можно войти." });
  } catch (e) {
    sendError(res, e, "Не удалось обновить пароль");
  }
}

async function changePassword(req, res) {
  try {
    const currentPassword = req.body.currentPassword;
    const newPassword = req.body.newPassword;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Укажите текущий и новый пароль" });
    }
    const passwordError = validatePassword(newPassword);
    if (passwordError) return res.status(400).json({ message: passwordError });
    if (currentPassword === newPassword) {
      return res.status(400).json({ message: "Новый пароль должен отличаться от текущего" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: "Текущий пароль неверный" });
    }

    user.password = newPassword;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    user.sessionVersion = (Number(user.sessionVersion) || 0) + 1;
    await user.save();

    issueSession(req, res, user);
  } catch (e) {
    sendError(res, e, "Не удалось сменить пароль");
  }
}

module.exports = { register, login, me, logout, forgotPassword, resetPassword, changePassword };
