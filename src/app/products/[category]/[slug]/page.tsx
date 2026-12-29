import { Suspense } from "react";
import { connection } from "next/server";
import ProductPageClient from "./ProductPageClient";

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

export default function ProductPage() {
  return (
    <>
      <ProductPageClient />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
