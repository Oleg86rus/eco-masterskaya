/**
 * Константы проекта Эко-мастерская
 * Здесь хранятся категории, объёмы, контакты и другие статические данные.
 */

export const SITE_NAME = "Эко-мастерская";
export const SITE_DESCRIPTION =
  "Производство сыродавленного масла, натурального мыла ручной работы и услуги парения в бане";

export const CONTACTS = {
  phone: "+7 (922) 247-43-23",
  phoneRaw: "+79222474323",
  address: "ул. Игоря Киртбая, д. 29, г. Сургут",
  email: "o.pototskiy@yandex.ru",
  socials: {
    vk: "https://vk.ru/eco_product_surgut",
    instagram: "https://instagram.com/pov_surgut",
    telegram: "", // добавить позже
    max: "",      // добавить позже
    youtube: "",  // добавить позже
  },
};

/** Объёмы масел (мл) */
export const OIL_VOLUMES = [10, 30, 50, 100, 200, 330, 500] as const;

/** Вес муки и жмыха (г) */
export const FLOUR_WEIGHTS = [250, 500, 1000] as const;

/** Объёмы напитков (мл) */
export const DRINK_VOLUMES = [500, 1000, 1500] as const;

/** Категории продукции */
export const CATEGORIES = [
  {
    id: "oils",
    slug: "oils",
    name: "Масла",
    description: "Сыродавленные масла холодного отжима",
  },
  {
    id: "soap",
    slug: "soap",
    name: "Мыло",
    description: "Натуральное мыло ручной работы",
  },
  {
    id: "butters",
    slug: "butters",
    name: "Баттеры",
    description: "Натуральные баттеры",
  },
  {
    id: "flour",
    slug: "flour",
    name: "Мука",
    description: "Мука из жмыха масел",
  },
  {
    id: "cake",
    slug: "cake",
    name: "Жмых",
    description: "Жмых от сыродавленных масел",
  },
  {
    id: "drinks",
    slug: "drinks",
    name: "Напитки",
    description: "Ферментированные напитки",
  },
] as const;

/** Виды парения */
export const BANYA_SERVICES = [
  {
    id: "group",
    slug: "group",
    name: "Групповой бесконтактный прогрев",
    duration: "от 2 часов",
    price: 4000,
  },
  {
    id: "individual-2h",
    slug: "individual-2h",
    name: "Индивидуальное парение",
    duration: "2 часа",
    price: 7000,
  },
  {
    id: "advanced",
    slug: "advanced",
    name: "Продвинутое парение",
    duration: "7+ часов",
    price: 48500,
  },
] as const;
