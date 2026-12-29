import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/shared/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: "Сыродавленное масло, натуральное мыло, парение в бане — Сургут",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F3EB",
    theme_color: "#1B5E3B",
    lang: "ru",
    icons: [
      { src: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/logo-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
