const COOKIE_NAME = "eco_session";

function parseCookies(header) {
  const out = {};
  String(header || "")
    .split(";")
    .forEach((part) => {
      const idx = part.indexOf("=");
      if (idx === -1) return;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if (!key) return;
      try {
        out[key] = decodeURIComponent(value);
      } catch {
        out[key] = value;
      }
    });
  return out;
}

function readSessionToken(req) {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[COOKIE_NAME]) return cookies[COOKIE_NAME];
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return null;
}

function cookieSecure(req) {
  if (process.env.COOKIE_SECURE === "1") return true;
  if (process.env.COOKIE_SECURE === "0") return false;
  const proto = String(req?.headers?.["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  return Boolean(req?.secure || proto === "https");
}

function sessionCookieOptions(req) {
  return {
    httpOnly: true,
    secure: cookieSecure(req),
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function setSessionCookie(res, token, req) {
  res.cookie(COOKIE_NAME, token, sessionCookieOptions(req || res.req));
}

function clearSessionCookie(res, req) {
  res.clearCookie(COOKIE_NAME, { ...sessionCookieOptions(req || res.req), maxAge: 0 });
}

function allowedOrigins() {
  return (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function originAllowed(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return allowedOrigins().includes(url.origin);
  } catch {
    return allowedOrigins().includes(value);
  }
}

function checkMutationOrigin(req, res, next) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return next();
  }
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (origin) {
    if (!originAllowed(origin)) {
      return res.status(403).json({ message: "Запрос отклонён" });
    }
    return next();
  }
  if (referer && !originAllowed(referer)) {
    return res.status(403).json({ message: "Запрос отклонён" });
  }
  next();
}

module.exports = {
  COOKIE_NAME,
  parseCookies,
  readSessionToken,
  setSessionCookie,
  clearSessionCookie,
  checkMutationOrigin,
  allowedOrigins,
  originAllowed,
};
