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
  volume?: number;
  weight?: number;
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
  discountPercent?: number;
  description: string;
  includes?: string[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}
