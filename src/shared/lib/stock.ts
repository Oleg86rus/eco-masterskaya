export const OUT_OF_STOCK_LABEL = "временно отсутствует сырье";

const STATUS_SHORT_DESCRIPTIONS = new Set(["Только под заказ", "Наличие уточняется"]);

/** Скрывает краткое описание, если оно повторяет бейдж статуса. */
export function visibleShortDescription(text?: string) {
  const value = (text || "").trim();
  if (!value || STATUS_SHORT_DESCRIPTIONS.has(value)) return "";
  return value;
}

type StockProduct = {
  inStock?: boolean;
  category?: { slug?: string } | string;
  variants?: { inStock?: boolean }[];
};

function categorySlugOf(product: StockProduct, categorySlug?: string) {
  if (categorySlug) return categorySlug;
  if (typeof product.category === "object" && product.category?.slug) {
    return product.category.slug;
  }
  return "";
}

/** Товар нельзя заказать: в админке отмечено «Нет в наличии». Мука под заказ сюда не попадает. */
export function isProductOutOfStock(product: StockProduct, categorySlug?: string) {
  if (product.inStock === false) return true;
  if (product.inStock === true) return false;
  if (categorySlugOf(product, categorySlug) === "flour") return false;
  const variants = product.variants || [];
  return variants.length > 0 && variants.every((variant) => variant.inStock === false);
}
