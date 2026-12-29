/**
 * Клиент API каталога: категории, товары, услуги, загрузка изображений.
 * Базовый URL: NEXT_PUBLIC_API_URL.
 * Простой in-memory кэш для GET-запросов ускоряет повторные переходы.
 */
import { api } from "./client";

const cache = new Map<string, { data: unknown; expires: number }>();
const CACHE_TTL = 60_000; // 1 минута

async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data as T;
  const data = await fetcher();
  cache.set(key, { data, expires: Date.now() + CACHE_TTL });
  return data;
}

/** Сбросить кэш каталога (после изменений в админке) */
export function invalidateCatalogCache() {
  cache.clear();
}

export type ApiCategory = {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
};

export type ApiVariant = {
  _id: string;
  volume?: number;
  weight?: number;
  unit: "ml" | "g" | "pcs";
  price: number;
  sku?: string;
  stock?: number;
  inStock?: boolean;
  isActive?: boolean;
};

export type ApiProduct = {
  _id: string;
  slug: string;
  category: ApiCategory | string;
  name: string;
  shortDescription?: string;
  description?: string;
  composition?: string;
  usage?: string;
  images?: string[];
  fixedPrice?: number;
  variants: ApiVariant[];
  discountPercent?: number;
  isActive?: boolean;
  inStock?: boolean;
  sortOrder?: number;
};

export type ApiBanyaService = {
  _id: string;
  slug: string;
  name: string;
  duration?: string;
  price: number;
  oldPrice?: number;
  promo?: string;
  discountPercent?: number;
  masterPrice?: number;
  description?: string;
  includes?: string[];
  images?: string[];
  isActive?: boolean;
  sortOrder?: number;
};

export function fetchCategories(all = false) {
  const key = `categories:${all}`;
  return cached(key, () => api<ApiCategory[]>(`/categories${all ? "?all=1" : ""}`));
}

export function fetchProducts(params?: {
  category?: string;
  all?: boolean;
  q?: string;
}) {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.all) query.set("all", "1");
  if (params?.q) query.set("q", params.q);
  const qs = query.toString();
  const key = `products:${qs}`;
  return cached(key, () => api<ApiProduct[]>(`/products${qs ? `?${qs}` : ""}`));
}

export function fetchProduct(idOrSlug: string) {
  return cached(`product:${idOrSlug}`, () => api<ApiProduct>(`/products/${idOrSlug}`));
}

export function createProduct(body: Partial<ApiProduct>, token: string) {
  invalidateCatalogCache();
  return api<ApiProduct>("/products", { method: "POST", body, token });
}

export function updateProduct(id: string, body: Partial<ApiProduct>, token: string) {
  invalidateCatalogCache();
  return api<ApiProduct>(`/products/${id}`, { method: "PATCH", body, token });
}

export function deleteProduct(id: string, token: string) {
  invalidateCatalogCache();
  return api(`/products/${id}`, { method: "DELETE", token });
}

export function fetchBanyaServices(all = false) {
  return cached(`banya:${all}`, () => api<ApiBanyaService[]>(`/banya${all ? "?all=1" : ""}`));
}

export function fetchBanyaService(idOrSlug: string) {
  return cached(`banya-service:${idOrSlug}`, () => api<ApiBanyaService>(`/banya/${idOrSlug}`));
}

export function createBanyaService(body: Partial<ApiBanyaService>, token: string) {
  invalidateCatalogCache();
  return api<ApiBanyaService>("/banya", { method: "POST", body, token });
}

export function updateBanyaService(id: string, body: Partial<ApiBanyaService>, token: string) {
  invalidateCatalogCache();
  return api<ApiBanyaService>(`/banya/${id}`, { method: "PATCH", body, token });
}

export function deleteBanyaService(id: string, token: string) {
  invalidateCatalogCache();
  return api(`/banya/${id}`, { method: "DELETE", token });
}

export function createCategory(body: Partial<ApiCategory>, token: string) {
  invalidateCatalogCache();
  return api<ApiCategory>("/categories", { method: "POST", body, token });
}

export function updateCategory(id: string, body: Partial<ApiCategory>, token: string) {
  invalidateCatalogCache();
  return api<ApiCategory>(`/categories/${id}`, { method: "PATCH", body, token });
}

export async function uploadImage(file: File, token: string) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Ошибка загрузки");
  return data as { url: string; filename: string };
}
