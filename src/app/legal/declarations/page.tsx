import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL } from "@/shared/lib/constants";

export const metadata: Metadata = {
  title: "Декларации соответствия",
  description: "Декларации о соответствии на масла Эко-мастерской",
};

const DECLARATIONS = [
  {
    product: "Масло горчичное и его фракции нерафинированное",
    number: "ЕАЭС N RU Д-RU.РА07.В.22675/24",
    temp: "врЕАЭС(ТР).РА07.51106/24",
    registered: "11.09.2024",
    validUntil: "10.09.2029",
    file: "/declarations/mustard.pdf",
    preview: "/declarations/mustard-1.jpg",
  },
  {
    product: "Масло кокосовое (копровое) и его фракции нерафинированное",
    number: "ЕАЭС N RU Д-RU.РА07.В.22673/24",
    temp: "врЕАЭС(ТР).РА07.51103/24",
    registered: "11.09.2024",
    validUntil: "10.09.2029",
    file: "/declarations/coconut.pdf",
    preview: "/declarations/coconut-1.jpg",
  },
  {
    product: "Масло растительное — смесь (нерафинированное)",
    number: "ЕАЭС N RU Д-RU.РА07.В.22665/24",
    temp: "врЕАЭС(ТР).РА07.51093/24",
    registered: "11.09.2024",
    validUntil: "10.09.2029",
    file: "/declarations/blend.pdf",
    preview: "/declarations/blend-1.jpg",
  },
];

export default function DeclarationsPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <p className="text-sm text-text-secondary mb-2">
        <Link href="/" className="text-primary hover:underline">
          Главная
        </Link>
        {" / "}
        Декларации соответствия
      </p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-4">
        Декларации соответствия
      </h1>
      <p className="text-text-secondary mb-8 break-words">
        Ниже опубликованы декларации, файлы которых есть на сайте: горчичное
        масло, кокосовое масло и смесь растительных масел. На странице указаны
        номера из этих документов. Ссылки на записи в реестре Росаккредитации
        будут добавлены после сверки. Для остальных товаров каталога файлы
        деклараций на сайте пока не опубликованы.
      </p>

      <div className="space-y-6">
        {DECLARATIONS.map((d) => (
          <div
            key={d.number}
            className="bg-white rounded-[16px] border border-border p-5 sm:p-6"
          >
            <h2 className="font-semibold text-lg mb-2 break-words">{d.product}</h2>
            <dl className="text-sm space-y-1 text-text-secondary mb-4">
              <div className="flex flex-col sm:flex-row sm:gap-2">
                <dt className="font-medium text-text shrink-0">Рег. номер:</dt>
                <dd className="break-all">{d.number}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:gap-2">
                <dt className="font-medium text-text shrink-0">Временный номер:</dt>
                <dd className="break-all">{d.temp}</dd>
              </div>
              <div>
                <span className="font-medium text-text">Дата регистрации:</span>{" "}
                {d.registered}
              </div>
              <div>
                <span className="font-medium text-text">Действует до:</span>{" "}
                {d.validUntil}
              </div>
              <div>
                <span className="font-medium text-text">Срок по опубликованному документу:</span>{" "}
                до {d.validUntil}. Статус в реестре нужно сверить отдельно.
              </div>
            </dl>
            <a href={d.file} target="_blank" rel="noopener noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={d.preview}
                alt={`Декларация: ${d.product}`}
                className="w-full rounded-[12px] border border-border"
              />
            </a>
            <a
              href={d.file}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-primary text-sm hover:underline"
            >
              Открыть PDF →
            </a>
          </div>
        ))}
      </div>

      <p className="text-xs text-text-secondary mt-8">
        Заявитель: {LEGAL.fullName}, ИНН {LEGAL.inn}, ОГРНИП {LEGAL.ogrnip}.
        <br />
        Адрес: {LEGAL.address}.
      </p>

      <Link
        href="/products"
        className="inline-block mt-6 text-primary text-sm hover:underline"
      >
        ← К продукции
      </Link>
    </main>
  );
}
