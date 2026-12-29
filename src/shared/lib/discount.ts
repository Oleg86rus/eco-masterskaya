export function clampDiscount(value: unknown) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 0;
  return Math.min(100, Math.max(0, Math.round(amount)));
}

export function applyDiscount(price: number, discountPercent?: number) {
  const base = Math.max(0, Number(price) || 0);
  const discount = clampDiscount(discountPercent);
  if (!discount || base <= 0) {
    return { base, current: Math.round(base), discountPercent: 0, hasDiscount: false, label: "" };
  }
  return {
    base,
    current: Math.max(0, Math.round(base * (1 - discount / 100))),
    discountPercent: discount,
    hasDiscount: true,
    label: `−${discount}%`,
  };
}

/** Скидка услуги: если задана цена мастера, процент снимается только с неё. */
export function applyServiceDiscount(service: {
  price: number;
  discountPercent?: number;
  masterPrice?: number;
}) {
  const base = Math.max(0, Number(service.price) || 0);
  const master = Math.max(0, Number(service.masterPrice) || 0);
  const discount = clampDiscount(service.discountPercent);
  if (discount && master > 0 && master <= base) {
    const masterSale = Math.max(0, Math.round(master * (1 - discount / 100)));
    return {
      base,
      current: Math.max(0, base - master + masterSale),
      discountPercent: discount,
      hasDiscount: true,
      label: `−${discount}% мастер`,
    };
  }
  return applyDiscount(base, discount);
}

export function productBasePrice(product: {
  fixedPrice?: number;
  variants?: { price: number }[];
}) {
  if (product.fixedPrice && product.fixedPrice > 0) return product.fixedPrice;
  const prices = (product.variants || []).map((v) => v.price).filter((x) => x > 0);
  return prices.length ? Math.min(...prices) : 0;
}

export function productSalePrice(product: {
  fixedPrice?: number;
  variants?: { price: number }[];
  discountPercent?: number;
}) {
  return applyDiscount(productBasePrice(product), product.discountPercent);
}
