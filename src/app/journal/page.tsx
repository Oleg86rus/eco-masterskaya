import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Журнал",
  description:
    "О сыродавленном масле, натуральном мыле и банной культуре — полезные материалы Эко-мастерской, Сургут",
};

const ARTICLES = [
  {
    slug: "zivoe-maslo",
    title: "Что такое сыродавленное масло",
    excerpt:
      "Холодный отжим в бочонке без рафинации: чем «живое» масло отличается от магазинного и как его хранить.",
    tag: "Масла",
  },
  {
    slug: "banya-znakomstvo",
    title: "Познакомиться с баней заново",
    excerpt:
      "Мягкий пар, бесконтактный прогрев и спокойный ритм — формат для тех, кто устал от «жёсткой» бани или пробует впервые.",
    tag: "Парение",
  },
  {
    slug: "podarok-iz-masterskoy",
    title: "Подарок из мастерской",
    excerpt:
      "Масло, мыло, баттер и запись на парение — как собрать набор под близкого человека без случайного выбора.",
    tag: "Идеи",
  },
];

export default function JournalPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Журнал" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2">Журнал</h1>
      <p className="text-text-secondary mb-8 break-words">
        Короткие материалы о продуктах и парении. Подробности и живые кадры — также в
        Telegram:{" "}
        <a
          href="https://t.me/eco_masterskaya"
          className="text-primary hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Эко-мастерская
        </a>
        {" · "}
        <a
          href="https://t.me/parterritory"
          className="text-primary hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Территория Пара
        </a>
        .
      </p>

      <div className="space-y-4">
        {ARTICLES.map((a) => (
          <Link
            key={a.slug}
            href={`/journal/${a.slug}`}
            className="block bg-white rounded-[16px] border border-border p-5 sm:p-6 hover:shadow-md transition-shadow ui-card-hover"
          >
            <span className="text-xs font-medium text-primary">{a.tag}</span>
            <h2 className="text-lg font-semibold mt-1 break-words">{a.title}</h2>
            <p className="text-sm text-text-secondary mt-2 break-words">{a.excerpt}</p>
            <span className="inline-block mt-3 text-sm text-primary">Читать →</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
