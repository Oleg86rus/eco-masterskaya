const PUNYCODE_HOST = "xn----8sbatwdlowicj0lrb.xn--p1ai";
const UNICODE_HOST = "эко-мастерская.рф";

/** Публичный адрес сайта с русским доменом, без технической записи xn--. */
export function publicSiteUrl(raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000") {
  return String(raw)
    .trim()
    .replace(/\/$/, "")
    .replaceAll(`www.${PUNYCODE_HOST}`, `www.${UNICODE_HOST}`)
    .replaceAll(PUNYCODE_HOST, UNICODE_HOST);
}

export const SITE_URL = publicSiteUrl();

export const SITE_NAME = "Эко-мастерская";

export const DEFAULT_DESCRIPTION =
  "Сыродавленное масло — бережный отжим в бочонке при регулируемой температуре в помещении, до 20 градусов, натуральное мыло ручной работы, баттеры, мука и жмых. Парение в бане. Сургут. Доставка и самовывоз.";

export const DEFAULT_KEYWORDS = [
  "эко мастерская Сургут",
  "сыродавленное масло",
  "масло холодного отжима",
  "масло холодного отжима Сургут",
  "живое масло",
  "кедровое масло Сургут",
  "льняное масло холодный отжим",
  "натуральное мыло ручной работы",
  "мыло Сургут",
  "парение в бане Сургут",
  "баттер",
  "жмых",
  "эко продукты Сургут",
  "купить масло холодного отжима",
  "мыло ручной работы Сургут",
  "сыродавленное масло купить",
];

/** Базовые Open Graph-поля */
export function ogDefaults(overrides?: {
  title?: string;
  description?: string;
  url?: string;
  image?: string;
}) {
  const title = overrides?.title || `${SITE_NAME} | Живое масло и натуральное мыло`;
  const description = overrides?.description || DEFAULT_DESCRIPTION;
  const url = overrides?.url || SITE_URL;
  const image = overrides?.image || "/images/hero-shelf.png";
  return {
    type: "website" as const,
    locale: "ru_RU",
    url,
    siteName: SITE_NAME,
    title,
    description,
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  };
}
