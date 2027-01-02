import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Что такое сыродавленное масло",
  description: "Что такое сыродавленное масло — Эко-мастерская, Сургут",
};

export default function ArticlePage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Журнал", href: "/journal" },
          { label: "Что такое сыродавленное масло" },
        ]}
      />
      <p className="text-xs font-medium text-primary mb-2">Масла</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">Что такое сыродавленное масло</h1>
      <div className="space-y-4 text-text-secondary leading-relaxed break-words">

        <p>Сыродавленное масло Эко-мастерской получают бережным механическим отжимом семян и орехов в бочонке — без предварительного нагрева сырья, без рафинации, дезодорации, химических растворителей и прочих манипуляций.</p>
        <p>В отличие от распространённого термина «холодного отжима», который производят как правило на шнековых прессах (где температура на вале поднимается до высоких температур, пример 160–200 °C, необходимо уточнять в ТТХ конкретного прибора), наш процесс происходит при регулируемой температуре в помещении, до 20 градусов. Нет контакта с металлом — масло не окисляется в процессе.</p>
        <p>Большинство таких масел не предназначено для жарки: добавляйте в салаты, готовые блюда, каши или используйте в уходе за кожей. Храните в темном, прохладном месте, плотно закрытым.</p>
        <p>Опубликованные декларации на горчичное масло, кокосовое масло и смесь масел — в <Link href="/legal/declarations" className="text-primary hover:underline">разделе документов</Link>. Для остальных масел номер декларации на сайте пока не указан. Объёмы от пробных до семейных — в <Link href="/products/oils" className="text-primary hover:underline">каталоге масел</Link>.</p>

      </div>
      <Link href="/journal" className="inline-block mt-10 text-primary text-sm hover:underline">
        ← Все материалы
      </Link>
    </main>
  );
}
