/** Фото товаров из public/products. Ключ — slug. */
export const PRODUCT_IMAGES: Record<string, string[]> = {
  "hvoynyy-led": ["/products/hvoynyy-led.jpg"],
  "goryachiy-glintveyn": ["/products/goryachiy-glintveyn.jpg"],
  "marselskoe": ["/products/marselskoe.jpg"],
  "shokoladnoe": ["/products/shokoladnoe.jpg"],
  "kokosovoe": ["/products/kokosovoe.jpg", "/products/kokos-struzhka.jpg"],
  "kastilskoe": ["/products/kastilskoe.jpg"],
  "batter-bez-em": ["/products/batter.jpg"],
  "batter-s-em": ["/products/batter.jpg"],
  "batter-doterra": ["/products/batter.jpg"],
  "ferment-antiparasitic": ["/products/drinks.jpg"],
  mindalnoe: ["/products/mindalnoe.jpg"],
  tykvennoe: ["/products/tykvennoe.jpg"],
  konoplyanoe: ["/products/konoplyanoe.jpg"],
  "abrikosovoy-kostochki": ["/products/abrikosovoy-kostochki.jpg"],
  "semyan-shipovnika": ["/products/semyan-shipovnika.jpg"],
  lnyanoe: ["/products/lnyanoe.jpg"],
  "kedrovoe-pokupnoe": ["/products/kedrovoe-yadra.jpg"],
  "kedrovoe-mestnoe": ["/products/kedrovoe.jpg"],
  "gretskogo-orekha": ["/products/gretskogo-orekha.jpg"],
  oblepihovoe: ["/products/oblepihovoe.jpg"],
  kakao: ["/products/kakao.jpg"],
  ryzhikovoe: ["/products/ryzhikovoe.jpg"],
  "vinogradnoy-kostochki": ["/products/vinogradnoy-kostochki.jpg"],
  amarantovoe: ["/products/amarantovoe.jpg"],
  "chernogo-tmina-indiya": ["/products/chernogo-tmina.jpg"],
  "chernogo-tmina-efiopiya": ["/products/chernogo-tmina.jpg"],
  rastoropshi: ["/products/rastoropshi.jpg"],
  gorchichnoe: ["/products/gorchichnoe.jpg"],
  kunzhutnoe: ["/products/kunzhutnoe.jpg"],
  gvozdiki: ["/products/gvozdiki.jpg"],
  kastorovoe: ["/products/kastorovoe.jpg"],
  makovoe: ["/products/makovoe.jpg"],
  "semyan-chia": ["/products/semyan-chia.jpg"],
  "pryanyy-ryzhik": ["/products/pryanyy-ryzhik.jpg"],
};

const FLOUR_IMAGE = "/images/flour.jpg";
const CAKE_IMAGE = "/images/cake.jpg";

/**
 * Кадрирование в квадрате: object-[X_Y].
 * X — горизонталь, Y — вертикаль. Больше % — сдвиг кадра к этому краю.
 */
export const PRODUCT_IMAGE_FIT: Record<string, string> = {
  kokosovoe: "object-cover object-[62%_60%]",
  kakao: "object-cover object-[center_58%]",
  "ferment-antiparasitic": "object-cover object-[center_46%]",
  marselskoe: "object-cover object-[40%_58%]",
  shokoladnoe: "object-cover object-[center_54%]",
  "hvoynyy-led": "object-cover object-[42%_70%]",
  kastilskoe: "object-cover object-[center_66%]",
  "goryachiy-glintveyn": "object-cover object-[40%_56%]",
  "batter-bez-em": "object-cover object-[center_48%]",
  "batter-s-em": "object-cover object-[center_48%]",
  "batter-doterra": "object-cover object-[center_48%]",
};

export function getProductImages(
  slug: string,
  fallback?: string[],
  categorySlug?: string
): string[] {
  if (categorySlug === "flour" || slug.startsWith("muka-")) return [FLOUR_IMAGE];
  if (categorySlug === "cake" || slug.startsWith("zhmyh-")) return [CAKE_IMAGE];
  const mapped = PRODUCT_IMAGES[slug];
  if (mapped?.length) return mapped;
  return fallback?.length ? fallback : [];
}

export function getProductImageFit(slug: string) {
  return PRODUCT_IMAGE_FIT[slug] || "object-cover object-center";
}
