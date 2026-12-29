import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { fetchServiceServer } from "@/shared/lib/product-seo";
import { SITE_NAME, SITE_URL } from "@/shared/lib/seo";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";
import { applyServiceDiscount } from "@/shared/lib/discount";
import { banyaPricePrefix, stripBanyaMarkup } from "@/shared/lib/banya-description";

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function DynamicMarker() {
  await connection();
  return null;
}

export async function generateStaticParams() {
  try {
    const res = await fetch(`${API}/banya`);
    if (!res.ok) return [];
    const services = (await res.json()) as { slug: string }[];
    return services.map((service) => ({ slug: service.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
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
