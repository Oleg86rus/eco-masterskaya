import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "О мастерской",
  description:
    "Эко-мастерская в Сургуте — семейное производство сыродавленного масла, натурального мыла и парение в бане. История мастерской, Олег и София.",
  alternates: { canonical: "/about" },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
