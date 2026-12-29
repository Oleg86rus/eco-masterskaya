import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  fetchProductServer,
  productPrice,
  productImage,
} from "@/shared/lib/product-seo";
import {
  getProductImageAlt,
  getProductSeoDescription,
} from "@/shared/lib/product-seo-copy";
import { SITE_NAME, SITE_URL } from "@/shared/lib/seo";

type Props = {
  params: Promise<{ category: string; slug: string }>;
  children: React.ReactNode;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function DynamicMarker() {
  await connection();
  return null;
}

export async function generateStaticParams() {
  try {
    const res = await fetch(`${API}/products`);
    if (!res.ok) return [];
    const products = (await res.json()) as {
      slug: string;
      category?: { slug?: string } | string;
    }[];
    return products
      .map((product) => {
        const category =
          typeof product.category === "object" ? product.category?.slug : "";
        return category ? { category, slug: product.slug } : null;
      })
      .filter((item): item is { category: string; slug: string } => Boolean(item));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { category, slug } = await params;
  const product = await fetchProductServer(slug);

  if (!product) {
    return {
      title: "Товар не найден",
      robots: { index: false },
    };
  }

  const price = productPrice(product);
  const title = price > 0 ? `${product.name} — от ${price} ₽` : product.name;
  const description =
    getProductSeoDescription(
      slug,
      product.shortDescription || product.description
    ) || `${product.name} от ${SITE_NAME}. Натуральная продукция, заказ в Сургуте.`;
  const imageAlt = getProductImageAlt(slug, product.name);

  return {
    title,
    description,
    alternates: {
      canonical: `/products/${category}/${slug}`,
    },
    openGraph: {
      title: `${product.name} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/products/${category}/${slug}`,
      type: "website",
      images: [
        {
          url: productImage(product),
          alt: imageAlt,
        },
      ],
    },
  };
}

export default function ProductLayout({ children }: Props) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
