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

function applyServiceDiscount(service) {
  const base = Math.max(0, Number(service?.price) || 0);
  const master = Math.max(0, Number(service?.masterPrice) || 0);
  const discount = clampDiscount(service?.discountPercent);
  if (discount && master > 0 && master <= base) {
    const masterSale = Math.max(0, Math.round(master * (1 - discount / 100)));
    return {
      base,
      current: Math.max(0, base - master + masterSale),
      discountPercent: discount,
      hasDiscount: true,
    };
  }
  return applyDiscount(base, discount);
}

function promoLabel(discountPercent, masterPrice) {
  const discount = clampDiscount(discountPercent);
  if (!discount) return "";
  return Number(masterPrice) > 0 ? `−${discount}% мастер` : `−${discount}%`;
}

function readDiscount(body) {
  if (!body || body.discountPercent === undefined) return undefined;
  return clampDiscount(body.discountPercent);
}

module.exports = { clampDiscount, applyDiscount, applyServiceDiscount, promoLabel, readDiscount };
