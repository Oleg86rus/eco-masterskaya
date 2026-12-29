import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Познакомиться с баней заново",
  description: "Познакомиться с баней заново — Эко-мастерская, Сургут",
};

export default function ArticlePage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Журнал", href: "/journal" },
          { label: "Познакомиться с баней заново" },
        ]}
      />
      <p className="text-xs font-medium text-primary mb-2">Парение</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">Познакомиться с баней заново</h1>
      <div className="space-y-4 text-text-secondary leading-relaxed break-words">

        <p>Канал <a href="https://t.me/parterritory" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">«Территория Пара»</a> — о банной культуре и парении в Сургуте: мягкий пар, традиции, внимание к самочувствию.</p>
        <p><strong>Бесконтактный прогрев</strong> — комфортная температура, ароматы трав или масел, спокойный ритм. Удобный вход, если давно не были в парной или не любите жёсткий формат.</p>
        <p>Программы и запись — в разделе <Link href="/banya" className="text-primary hover:underline">Парение</Link>.</p>

      </div>
      <Link href="/journal" className="inline-block mt-10 text-primary text-sm hover:underline">
        ← Все материалы
      </Link>
    </main>
  );
}
