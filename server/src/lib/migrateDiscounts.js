const BanyaService = require("../models/BanyaService");
const { clampDiscount, promoLabel } = require("./discount");

/**
 * Раньше у услуг парения скидка хранилась как сниженная price и старая oldPrice.
 * Теперь базовая цена лежит в price, а процент — в discountPercent.
 */
async function migrateCatalogDiscounts() {
  const services = await BanyaService.find({
    oldPrice: { $gt: 0 },
    $or: [{ discountPercent: { $exists: false } }, { discountPercent: 0 }, { discountPercent: null }],
  });

  for (const service of services) {
    const sale = Number(service.price) || 0;
    const base = Number(service.oldPrice) || 0;
    if (!(base > sale && sale > 0)) continue;
    const discountPercent = clampDiscount(Math.round((1 - sale / base) * 100));
    service.price = base;
    service.discountPercent = discountPercent;
    service.promo = service.promo || promoLabel(discountPercent);
    await service.save();
    console.log(`↻ Скидка услуги ${service.slug}: ${discountPercent}% от ${base} ₽`);
  }
}

module.exports = { migrateCatalogDiscounts };
