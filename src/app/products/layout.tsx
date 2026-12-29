import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Каталог продукции",
  description:
    "Сыродавленные масла, натуральное мыло, баттеры, мука и жмых собственного производства. Заказ онлайн в Сургуте.",
  alternates: { canonical: "/products" },
  openGraph: {
    title: "Каталог продукции | Эко-мастерская",
    description: "Натуральные масла, мыло и продукты холодного отжима",
  },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
