import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import {
  SITE_NAME,
  SITE_URL,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
} from "@/shared/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — сыродавленное масло, натуральное мыло и парение в Сургуте`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — живое масло, мыло ручной работы, парение`,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/images/hero-shelf.png",
        width: 512,
        height: 512,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Сургут`,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/hero-shelf.png"],
  },
  other: {
    "geo.region": "RU-KHM",
    "geo.placename": "Сургут",
  },
};

export default function HomePage() {
  return <HomePageClient />;
}
