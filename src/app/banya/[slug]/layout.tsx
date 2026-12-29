import type { Metadata } from "next";
import { fetchServiceServer } from "@/shared/lib/product-seo";
import { SITE_NAME, SITE_URL } from "@/shared/lib/seo";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await fetchServiceServer(slug);

  if (!service) {
    return { title: "Услуга не найдена", robots: { index: false } };
  }

  const photo = getBanyaServiceImage(slug, service.images);
  const title = `${service.name} — ${service.price} ₽`;
  const description =
    service.description ||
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
  return children;
}
