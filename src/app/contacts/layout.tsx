import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Связаться с Эко-мастерской в Сургуте: телефон, адрес, мессенджеры. Заявка на заказ масла, мыла и парение.",
  alternates: { canonical: "/contacts" },
};

export default function ContactsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
