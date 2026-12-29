export function stripBanyaMarkup(text?: string) {
  return (text || "")
    .replace(/\*\*/g, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function banyaCardExcerpt(text?: string) {
  const first = (text || "").split(/\n{2,}/)[0] || "";
  return stripBanyaMarkup(first.replace(/\n/g, " "));
}

const FROM_PRICE_SLUGS = new Set([
  "оценка-парной",
  "gruppovoy-progress",
  "individualnoe-2ch",
]);

export function banyaPricePrefix(slug?: string) {
  return slug && FROM_PRICE_SLUGS.has(slug) ? "от " : "";
}
