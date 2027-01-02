import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { fetchServiceServer } from "@/shared/lib/product-seo";
import { SITE_NAME, SITE_URL } from "@/shared/lib/seo";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";
import { applyServiceDiscount } from "@/shared/lib/discount";
import { banyaPricePrefix, stripBanyaMarkup } from "@/shared/lib/banya-description";
import {
  banyaStaticParams,
  isStaticParamPlaceholder,
} from "@/shared/lib/static-params";

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

async function DynamicMarker() {
  await connection();
  return null;
}

export async function generateStaticParams() {
  return banyaStaticParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  if (isStaticParamPlaceholder(slug)) {
    return { title: "Услуга не найдена", robots: { index: false } };
  }
  const service = await fetchServiceServer(slug);

  if (!service) {
    return { title: "Услуга не найдена", robots: { index: false } };
  }

  const photo = getBanyaServiceImage(slug, service.images);
  const salePrice = applyServiceDiscount(service).current;
  const title = `${service.name} — ${banyaPricePrefix(slug)}${salePrice} ₽`;
  const description =
    stripBanyaMarkup(service.description) ||
    `${service.name}${service.duration ? `, ${service.duration}` : ""}. Парение в бане, ${SITE_NAME}, Сургут.`;

  return {
    title,
    description,
    alternates: { canonical: `/banya/${slug}` },
    openGraph: {
      title: `${service.name} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/banya/${slug}`,
      images: photo
        ? [{ url: photo.src, alt: photo.alt || service.name }]
        : [{ url: "/logo.png", alt: SITE_NAME }],
    },
  };
}

export default function BanyaServiceLayout({ children }: Props) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
