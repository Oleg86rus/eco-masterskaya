const buckets = new Map();
const MAX_BUCKETS = 20000;

function prune(now) {
  if (buckets.size < MAX_BUCKETS) {
    for (const [key, current] of buckets) {
      if (current.resetAt <= now) buckets.delete(key);
    }
    return;
  }
  for (const [key, current] of buckets) {
    if (current.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size >= MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest) buckets.delete(oldest);
  }
}

function rateLimit({ windowMs, max, message }) {
  return (req, res, next) => {
    const key = `${req.ip || "unknown"}:${req.path}`;
    const now = Date.now();
    prune(now);
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    current.count += 1;
    if (current.count > max) {
      return res.status(429).json({
        message: message || "Слишком много попыток. Подождите немного.",
      });
    }
    next();
  };
}

module.exports = { rateLimit };
