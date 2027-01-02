import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import ProductPageClient from "./ProductPageClient";
import {
  isStaticParamPlaceholder,
  productStaticParams,
} from "@/shared/lib/static-params";

type Props = {
  params: Promise<{ category: string; slug: string }>;
};

async function DynamicMarker() {
  await connection();
  return null;
}

export async function generateStaticParams() {
  return productStaticParams();
}

export default async function ProductPage({ params }: Props) {
  const { category, slug } = await params;
  if (isStaticParamPlaceholder(category, slug)) notFound();

  return (
    <>
      <ProductPageClient />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
