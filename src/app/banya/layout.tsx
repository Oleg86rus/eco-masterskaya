import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Парение в бане",
  description:
    "Групповое и индивидуальное парение в бане в Сургуте. Классические и продвинутые программы. Запись онлайн.",
  alternates: { canonical: "/banya" },
  openGraph: {
    title: "Парение в бане | Эко-мастерская",
    description: "Запись на парение в Сургуте — групповые и индивидуальные сеансы",
  },
};

export default function BanyaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
