import { SITE_URL, SITE_NAME } from "@/shared/lib/seo";
import { getProductImages } from "@/shared/lib/product-images";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";
import {
  getProductImageAlt,
  getProductSeoDescription,
} from "@/shared/lib/product-seo-copy";
import { applyDiscount, applyServiceDiscount, productBasePrice } from "@/shared/lib/discount";
import { stripBanyaMarkup } from "@/shared/lib/banya-description";
import { isProductOutOfStock } from "@/shared/lib/stock";

type ProductLike = {
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  composition?: string;
  images?: string[];
  fixedPrice?: number;
  variants?: { price: number; volume?: number; weight?: number; unit?: string; inStock?: boolean }[];
  discountPercent?: number;
  inStock?: boolean;
  category?: { name?: string; slug?: string } | string;
};

type ServiceLike = {
  name: string;
  slug: string;
  description?: string;
  duration?: string;
  price: number;
  discountPercent?: number;
  masterPrice?: number;
  images?: string[];
  includes?: string[];
};

export function productPrice(p: ProductLike): number {
  return applyDiscount(productBasePrice(p), p.discountPercent).current;
}

export function productInStock(p: ProductLike): boolean {
  if (isProductOutOfStock(p)) return false;
  if (p.fixedPrice && p.fixedPrice > 0) return true;
  return (p.variants || []).some((v) => v.inStock !== false && v.price > 0);
}

export function productImage(p: ProductLike): string {
  const img = getProductImages(p.slug, p.images)[0];
  if (!img) return `${SITE_URL}/logo.png`;
  if (img.startsWith("http")) return img;
  return `${SITE_URL}${img.startsWith("/") ? "" : "/"}${img}`;
}

export function buildProductJsonLd(
  p: ProductLike,
  categorySlug: string
): Record<string, unknown> {
  const price = productPrice(p);
  const catName =
    typeof p.category === "object" && p.category?.name
      ? p.category.name
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description:
      getProductSeoDescription(p.slug, p.shortDescription || p.description) ||
      `${p.name} — ${SITE_NAME}`,
    image: {
      "@type": "ImageObject",
      url: productImage(p),
      caption: getProductImageAlt(p.slug, p.name),
    },
    sku: p.slug,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    category: catName,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${categorySlug}/${p.slug}`,
      priceCurrency: "RUB",
      price: price > 0 ? price : undefined,
      availability: productInStock(p)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };
}

export function buildServiceJsonLd(s: ServiceLike): Record<string, unknown> {
  const photo = getBanyaServiceImage(s.slug || "", s.images);
  const image = photo?.src
    ? photo.src.startsWith("http")
      ? photo.src
      : `${SITE_URL}${photo.src}`
    : `${SITE_URL}/logo.png`;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: stripBanyaMarkup(s.description) || `${s.name} — парение в бане, ${SITE_NAME}`,
    image,
    provider: {
      "@type": "LocalBusiness",
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: {
      "@type": "City",
      name: "Сургут",
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/banya/${s.slug}`,
      priceCurrency: "RUB",
      price: applyServiceDiscount(s).current,
      availability: "https://schema.org/InStock",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path?: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.path ? { item: `${SITE_URL}${item.path}` } : {}),
    })),
  };
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function fetchProductServer(idOrSlug: string) {
  try {
    const res = await fetch(`${API}/products/${idOrSlug}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as ProductLike;
  } catch {
    return null;
  }
}

export async function fetchServiceServer(idOrSlug: string) {
  try {
    const res = await fetch(`${API}/banya/${idOrSlug}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as ServiceLike;
  } catch {
    return null;
  }
}
