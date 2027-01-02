const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { readSessionToken } = require("../lib/session");

const JWT_ALG = "HS256";

function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      sv: Number(user.sessionVersion) || 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d", algorithm: JWT_ALG }
  );
}

function sessionStillValid(user, decoded) {
  if (!user || !user.isActive) return false;
  if ((Number(user.sessionVersion) || 0) !== (Number(decoded.sv) || 0)) return false;
  if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime() - 1000) {
    return false;
  }
  return true;
}

async function protect(req, res, next) {
  try {
    const token = readSessionToken(req);
    if (!token) {
      return res.status(401).json({ message: "Требуется авторизация" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: [JWT_ALG] });
    const user = await User.findById(decoded.id);
    if (!sessionStillValid(user, decoded)) {
      return res.status(401).json({ message: "Пользователь не найден или заблокирован" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Недействительный токен" });
  }
}

function optionalAuth(req, res, next) {
  const token = readSessionToken(req);
  if (!token) return next();
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: [JWT_ALG] }, async (err, decoded) => {
    if (err) return next();
    try {
      const user = await User.findById(decoded.id);
      if (sessionStillValid(user, decoded)) req.user = user;
    } catch {
      /* ignore */
    }
    next();
  });
}

function restrictTo(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Недостаточно прав" });
    }
    next();
  };
}

module.exports = { signToken, protect, optionalAuth, restrictTo, sessionStillValid };
