import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Админка",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  // Клиентские страницы админки читают текущую дату при отрисовке.
  // Suspense даёт сборке отложить этот кусок, а не падать на prerender.
  return <Suspense fallback={null}>{children}</Suspense>;
}
