import type { Metadata } from "next";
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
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
  return children;
}
