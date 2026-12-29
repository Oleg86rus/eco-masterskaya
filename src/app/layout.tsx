import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "@/shared/styles/globals.css";
import { Header } from "@/widgets/header/ui/Header";
import { TrustBar } from "@/widgets/header/ui/TrustBar";
import { Footer } from "@/widgets/footer/ui/Footer";
import { Providers } from "./providers";
import { ScrollToTop } from "@/shared/ui/ScrollToTop";
import { CookieBanner } from "@/shared/ui/CookieBanner";
import { NavigationProgress } from "@/shared/ui/NavigationProgress";
import { Suspense } from "react";
import { JsonLd } from "@/shared/ui/JsonLd";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
} from "@/shared/lib/seo";
import { CONTACTS } from "@/shared/lib/constants";
import { MAIN_PRESS_VIDEO } from "@/shared/lib/product-videos";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B5E3B",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Сыродавленное масло, мыло, парение в Сургуте`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logo-icon.png", sizes: "180x180", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Живое масло и натуральное мыло`,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/images/hero-shelf.png",
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/hero-shelf.png"],
  },
  category: "shopping",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  // Раскомментируйте и подставьте ID после регистрации в панелях:
  // verification: {
  //   google: "GOOGLE_SITE_VERIFICATION",
  //   yandex: "YANDEX_VERIFICATION",
  // },
};

const organizationLd = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness", "Store"],
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  description: DEFAULT_DESCRIPTION,
  telephone: CONTACTS.phoneRaw,
  address: {
    "@type": "PostalAddress",
    streetAddress: CONTACTS.address,
    addressLocality: "Сургут",
    addressRegion: "Ханты-Мансийский автономный округ",
    addressCountry: "RU",
  },
  areaServed: {
    "@type": "City",
    name: "Сургут",
  },
  sameAs: [
    CONTACTS.socials?.vk,
    CONTACTS.socials?.instagram,
    CONTACTS.socials?.telegram,
    CONTACTS.socials?.youtube,
  ].filter(Boolean),
  priceRange: "₽₽",
};

const videoLd = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: MAIN_PRESS_VIDEO.title,
  description: "Процесс холодного отжима масла в бочонке в Эко-мастерской, Сургут.",
  embedUrl: `https://vk.com/video_ext.php?oid=${MAIN_PRESS_VIDEO.oid}&id=${MAIN_PRESS_VIDEO.id}`,
  contentUrl: MAIN_PRESS_VIDEO.url,
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream text-text overflow-x-hidden">
        <JsonLd data={organizationLd} />
        <JsonLd data={videoLd} />
        <Providers>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <TrustBar />
          <Suspense fallback={<div className="h-14 lg:h-16 border-b border-border/70 bg-cream" />}>
            <Header />
          </Suspense>
          <div className="flex-1 w-full min-w-0">
            <Suspense fallback={null}>{children}</Suspense>
          </div>
          <Footer />
          <CookieBanner />
          <ScrollToTop />
        </Providers>
      </body>
    </html>
  );
}
