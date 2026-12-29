import { Product } from "@/shared/lib/types";

/**
 * Временные данные продуктов.
 * Позже будут загружаться из базы данных / CMS.
 */

export const products: Product[] = [
  // ——— МАСЛА ———
  {
    id: "oil-linen",
    slug: "lnyanoe",
    categoryId: "oils",
    name: "Льняное масло",
    shortDescription: "Сыродавленное масло холодного отжима",
    description:
      "Натуральное льняное масло первого холодного отжима. Сохраняет все полезные свойства семян льна.",
    composition: "100% масло семян льна",
    images: [],
    variants: [
      { id: "v10", volume: 10, unit: "ml", price: 0, inStock: true },
      { id: "v30", volume: 30, unit: "ml", price: 0, inStock: true },
      { id: "v50", volume: 50, unit: "ml", price: 0, inStock: true },
      { id: "v100", volume: 100, unit: "ml", price: 310, inStock: true },
      { id: "v200", volume: 200, unit: "ml", price: 510, inStock: true },
      { id: "v330", volume: 330, unit: "ml", price: 770, inStock: true },
      { id: "v500", volume: 500, unit: "ml", price: 1120, inStock: true },
    ],
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "oil-cedar-local",
    slug: "kedrovoe-mestnyy",
    categoryId: "oils",
    name: "Кедровое масло (местный орех)",
    shortDescription: "Из местного кедрового ореха в скорлупе",
    description: "Сыродавленное кедровое масло из местного ореха.",
    images: [],
    variants: [
      { id: "v100", volume: 100, unit: "ml", price: 0, inStock: true },
      { id: "v200", volume: 200, unit: "ml", price: 0, inStock: true },
      { id: "v330", volume: 330, unit: "ml", price: 0, inStock: true },
      { id: "v500", volume: 500, unit: "ml", price: 0, inStock: true },
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "oil-castor",
    slug: "kastorovoe",
    categoryId: "oils",
    name: "Касторовое масло",
    shortDescription: "Масло клещевины",
    description: "Натуральное касторовое масло.",
    images: [],
    variants: [
      { id: "v100", volume: 100, unit: "ml", price: 800, inStock: true },
      { id: "v200", volume: 200, unit: "ml", price: 1490, inStock: true },
      { id: "v330", volume: 330, unit: "ml", price: 2530, inStock: true },
      { id: "v500", volume: 500, unit: "ml", price: 3750, inStock: true },
    ],
    isActive: true,
    sortOrder: 3,
  },

  // ——— МЫЛО ———
  {
    id: "soap-marseille",
    slug: "marselskoe",
    categoryId: "soap",
    name: "Марсельское мыло",
    shortDescription: "Классическое марсельское мыло",
    description: "Натуральное марсельское мыло ручной работы.",
    images: [],
    variants: [],
    fixedPrice: 250,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "soap-castile",
    slug: "kastilskoe",
    categoryId: "soap",
    name: "Кастильское мыло",
    shortDescription: "Нежное кастильское мыло",
    description: "Натуральное кастильское мыло ручной работы.",
    images: [],
    variants: [],
    fixedPrice: 300,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "soap-chocolate",
    slug: "shokoladnoe",
    categoryId: "soap",
    name: "Шоколадное мыло",
    shortDescription: "Мыло с какао",
    description: "Натуральное шоколадное мыло ручной работы.",
    images: [],
    variants: [],
    fixedPrice: 350,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "soap-glintwein",
    slug: "goryachiy-glintveyn",
    categoryId: "soap",
    name: "Горячий глинтвейн",
    shortDescription: "Ароматное мыло с пряностями",
    description: "Мыло ручной работы с ароматом глинтвейна.",
    images: [],
    variants: [],
    fixedPrice: 360,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "soap-pine-ice",
    slug: "hvoynyy-led",
    categoryId: "soap",
    name: "Хвойный лёд",
    shortDescription: "Освежающее хвойное мыло",
    description: "Мыло ручной работы с хвойным ароматом.",
    images: [],
    variants: [],
    fixedPrice: 350,
    isActive: true,
    sortOrder: 5,
  },

  // ——— БАТТЕРЫ ———
  {
    id: "butter-pure",
    slug: "bez-efirnyh",
    categoryId: "butters",
    name: "Баттер без эфирных масел",
    shortDescription: "Чистая основа",
    description: "Натуральный баттер без добавления эфирных масел.",
    images: [],
    variants: [],
    fixedPrice: 500,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "butter-em",
    slug: "s-efirnymi",
    categoryId: "butters",
    name: "Баттер с эфирными маслами",
    shortDescription: "С композицией эфирных масел",
    description: "Баттер с добавлением эфирных масел.",
    images: [],
    variants: [],
    fixedPrice: 565,
    isActive: true,
    sortOrder: 2,
  },

  // ——— НАПИТКИ ———
  {
    id: "drink-antiparasitic",
    slug: "antiparazitarnyy",
    categoryId: "drinks",
    name: "Антипаразитарный напиток",
    shortDescription: "Ферментированный напиток",
    description: "Ферментированный антипаразитарный напиток.",
    images: [],
    variants: [
      { id: "v500", volume: 500, unit: "ml", price: 0, inStock: true },
      { id: "v1000", volume: 1000, unit: "ml", price: 0, inStock: true },
      { id: "v1500", volume: 1500, unit: "ml", price: 0, inStock: true },
    ],
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "drink-amanita",
    slug: "na-muhomore",
    categoryId: "drinks",
    name: "Напиток на мухоморе",
    shortDescription: "Ферментированный напиток",
    description: "Ферментированный напиток на мухоморе.",
    images: [],
    variants: [
      { id: "v500", volume: 500, unit: "ml", price: 0, inStock: true },
      { id: "v1000", volume: 1000, unit: "ml", price: 0, inStock: true },
      { id: "v1500", volume: 1500, unit: "ml", price: 0, inStock: true },
    ],
    isActive: true,
    sortOrder: 2,
  },
];

export function getProductsByCategory(categoryId: string) {
  return products.filter((p) => p.categoryId === categoryId && p.isActive);
}

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug && p.isActive);
}
