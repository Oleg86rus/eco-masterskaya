/**
 * Типы данных проекта Эко-мастерская
 */

export type CategoryId =
  | "oils"
  | "soap"
  | "butters"
  | "flour"
  | "cake"
  | "drinks";

export interface Category {
  id: CategoryId;
  slug: string;
  name: string;
  description: string;
}

export interface ProductVariant {
  id: string;
  volume?: number; // мл
  weight?: number; // г
  unit: "ml" | "g";
  price: number;
  sku?: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  slug: string;
  categoryId: CategoryId;
  name: string;
  shortDescription: string;
  description: string;
  composition?: string;
  usage?: string;
  images: string[];
  variants: ProductVariant[];
  /** Для мыла и баттеров цена фиксированная */
  fixedPrice?: number;
  discountPercent?: number;
  isActive: boolean;
  inStock?: boolean;
  sortOrder: number;
}

export interface BanyaService {
  id: string;
  slug: string;
  name: string;
  duration: string;
  price: number;
  description?: string;
  includes?: string[];
}

export interface ContactInfo {
  phone: string;
  phoneRaw: string;
  address: string;
  email?: string;
  socials: {
    vk?: string;
    instagram?: string;
    telegram?: string;
    max?: string;
    youtube?: string;
  };
}
