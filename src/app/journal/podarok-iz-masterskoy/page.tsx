import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Подарок из мастерской",
  description: "Подарок из мастерской — Эко-мастерская, Сургут",
};

export default function ArticlePage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Журнал", href: "/journal" },
          { label: "Подарок из мастерской" },
        ]}
      />
      <p className="text-xs font-medium text-primary mb-2">Идеи</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">Подарок из мастерской</h1>
      <div className="space-y-4 text-text-secondary leading-relaxed break-words">

        <p>Из ассортимента легко собрать подарок: живое масло, мыло ручной работы, баттер или запись на парение.</p>
        <p>Для кухни — льняное, рыжиковое, кунжутное; для ухода — касторовое, облепиховое, баттер; для настроения — «Горячий глинтвейн» или «Хвойный лёд».</p>
        <p><Link href="/products" className="text-primary hover:underline">Каталог</Link> и <Link href="/contacts" className="text-primary hover:underline">контакты</Link> — чтобы оформить заказ.</p>

      </div>
      <Link href="/journal" className="inline-block mt-10 text-primary text-sm hover:underline">
        ← Все материалы
      </Link>
    </main>
  );
}
