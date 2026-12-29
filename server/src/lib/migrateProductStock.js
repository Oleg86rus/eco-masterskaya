const Product = require("../models/Product");

/**
 * У старых товаров не было поля inStock на самом товаре.
 * Если все варианты уже стояли «нет в наличии», переносим это на карточку.
 * Мука остаётся доступной: её мелют под заказ.
 */
async function migrateProductStock() {
  const products = await Product.find({
    $or: [{ inStock: { $exists: false } }, { inStock: null }],
  }).populate("category", "slug");

  for (const product of products) {
    const categorySlug =
      product.category && typeof product.category === "object" ? product.category.slug : "";
    const variants = product.variants || [];
    const allVariantsOut =
      variants.length > 0 && variants.every((variant) => variant.inStock === false);
    product.inStock = categorySlug === "flour" ? true : !allVariantsOut;
    await product.save();
  }

  if (products.length) {
    console.log(`↻ Наличие проставлено у ${products.length} товар(ов)`);
  }
}

module.exports = { migrateProductStock };
