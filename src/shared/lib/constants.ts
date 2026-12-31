import { BanyaService, Category } from "./types";

export const SITE_NAME = "Эко-мастерская";

export const CONTACTS = {
  phone: "+7 (922) 247-43-23",
  phoneRaw: "+79222474323",
  address: "ул. Игоря Киртбая, д. 29, г. Сургут",
  email: "o.pototskiy@yandex.ru",
  socials: {
    vk: "https://vk.ru/eco_product_surgut",
    instagram: "https://instagram.com/pov_surgut",
    telegram: "https://t.me/eco_masterskaya",
    telegramBanya: "https://t.me/parterritory",
    maxBanya: "https://max.ru/channel_territoryapara",
    max: "https://max.ru/channel_ecomasterskaya",
    youtube: "https://www.youtube.com/@oleg086rus",
  },
  /** Прямые ссылки для кнопок (при появлении username MAX — замените) */
  /** Яндекс.Карты: виджет и открытие в приложении/браузере */
  yandexMapsEmbed:
    "https://yandex.ru/map-widget/v1/?ll=73.3459%2C61.2702&z=16&pt=73.3459,61.2702,pm2rdm&l=map&lang=ru_RU",
  yandexMapsLink: "https://yandex.ru/maps/-/CXXWjWIQ",
  twoGisLink: "https://go.2gis.com/P4p5n",
  messengers: {
    max: "https://max.ru/channel_ecomasterskaya",
    vk: "https://vk.ru/eco_product_surgut",
    telegramChannel: "https://t.me/eco_masterskaya",
  },
};

export const OIL_VOLUMES = [10, 30, 50, 100, 200, 330, 500] as const;
export const FLOUR_WEIGHTS = [250, 500, 1000] as const;
export const DRINK_VOLUMES = [500, 1000, 1500] as const;

export const CATEGORIES: Category[] = [
  { id: "oils", slug: "oils", name: "Масла", description: "Сыродавленные масла — отжим в бочонке при регулируемой температуре в помещении, до 20 градусов" },
  { id: "soap", slug: "soap", name: "Мыло", description: "Натуральное мыло ручной работы" },
  { id: "butters", slug: "butters", name: "Баттеры", description: "Натуральные баттеры" },
  { id: "flour", slug: "flour", name: "Мука", description: "Мука из жмыха масел" },
  { id: "cake", slug: "cake", name: "Жмых", description: "Жмых после отжима масла" },
  { id: "drinks", slug: "drinks", name: "Напитки", description: "Ферментированные напитки" },
];

export const BANYA_SERVICES: BanyaService[] = [
  {
    id: "gruppovoy-progress",
    slug: "gruppovoy-progress",
    name: "Групповой прогрев",
    duration: "от 2 часов",
    price: 3200,
    description:
      "Мягкий пар для компании до трёх человек. Сейчас −20%: от 3 200 ₽ вместо 4 000 ₽.",
    includes: ["До 3 гостей", "Мягкий пар 38–40 °C", "Ароматерапия", "Акция −20%"],
  },
  {
    id: "individualnoe-2ch",
    slug: "individualnoe-2ch",
    name: "Индивидуальное парение",
    duration: "2+ часа",
    price: 4900,
    description:
      "Персональный ритм с мастером. Сейчас −30%: 4 900 ₽ вместо 7 000 ₽.",
    includes: ["2+ часа", "Веники и мягкие контрасты", "Акция −30%"],
  },
  {
    id: "prodvinutoe-7ch",
    slug: "prodvinutoe-7ch",
    name: "Продвинутое парение",
    duration: "7+ часов",
    price: 45560,
    description:
      "День в бане для подготовленных. Сейчас −20% на услугу мастера: 45 560 ₽ вместо 48 500 ₽.",
    includes: ["7 заходов", "Веники, чаи, соки", "Чан", "Акция −20% на мастера"],
  },
];


/** Реквизиты продавца (ИП) — для оферты, подвала, документов */
export const LEGAL = {
  fullName: "Индивидуальный предприниматель Потоцкий Олег Викторович",
  shortName: "ИП Потоцкий О. В.",
  inn: "860225603431",
  ogrnip: "324861700042750",
  address: "ул. Игоря Киртбая, д. 29, г. Сургут, Ханты-Мансийский автономный округ — Югра, 628415",
  email: "o.pototskiy@yandex.ru",
  phone: "+7 (922) 247-43-23",
  phoneRaw: "+79222474323",
} as const;
