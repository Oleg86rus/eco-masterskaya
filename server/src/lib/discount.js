function clampDiscount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 0;
  return Math.min(100, Math.max(0, Math.round(amount)));
}

function applyDiscount(price, discountPercent) {
  const base = Math.max(0, Number(price) || 0);
  const discount = clampDiscount(discountPercent);
  if (!discount || base <= 0) {
    return { base, current: Math.round(base), discountPercent: 0, hasDiscount: false };
  }
  return {
    base,
    current: Math.max(0, Math.round(base * (1 - discount / 100))),
    discountPercent: discount,
    hasDiscount: true,
  };
}

function promoLabel(discountPercent) {
  const discount = clampDiscount(discountPercent);
  return discount ? `−${discount}%` : "";
}

function readDiscount(body) {
  if (!body || body.discountPercent === undefined) return undefined;
  return clampDiscount(body.discountPercent);
}

module.exports = { clampDiscount, applyDiscount, promoLabel, readDiscount };
