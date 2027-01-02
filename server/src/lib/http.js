function publicError(err, fallback) {
  if (err && err.status && err.status < 500 && err.message) return err.message;
  return fallback;
}

function sendError(res, err, fallback, status) {
  const code = status || err?.status || 500;
  if (code >= 500) console.error(err);
  res.status(code).json({ message: publicError(err, fallback) });
}

function clientIpSafe(req) {
  return String(req.ip || "unknown");
}

module.exports = { publicError, sendError, clientIpSafe };
