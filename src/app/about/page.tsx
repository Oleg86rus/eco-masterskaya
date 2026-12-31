"use client";

import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { FaqSection } from "@/shared/ui/FaqSection";
import { HOME_FAQ } from "@/shared/lib/faq";
import { CONTACTS } from "@/shared/lib/constants";
import { Button } from "@/shared/ui/Button";
import { MessengerChoiceLink } from "@/shared/ui/MessengerChoiceLink";

const OIL_TRAITS = [
  {
    title: "Свежесть",
    text: "Отжимаем под заказ, а не храним масло месяцами.",
  },
  {
    title: "Натуральность",
    text: "Только отжим в бочонках: без нагрева, металла, добавок и лишней обработки.",
  },
  {
    title: "Польза",
    text: "Сохраняем вкус, аромат и ценность семян и орехов.",
  },
  {
    title: "Любовь к делу",
    text: "Делаем продукт, который сами едим дома.",
  },
];

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "О нас" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">О мастерской</h1>

      <div className="mb-6 rounded-[16px] border border-primary/20 bg-cream px-4 py-4 sm:px-5">
        <p className="text-xs sm:text-sm font-medium text-primary mb-1">Семейное маслоделие</p>
        <p className="text-lg sm:text-xl font-semibold text-text break-words">
          Мы в маслоделии с 2021 года
        </p>
      </div>

      <div className="space-y-5 text-text-secondary leading-relaxed break-words">
        <p className="text-base sm:text-lg text-text">
          <strong className="text-primary">Эко-мастерская</strong> — семейное производство
          в Сургуте. Меня зовут Олег, я маслодел. Живое масло отжимаем вместе с женой
          Софией, родители помогают, когда нужна рука.
        </p>
        <p>
          Мы за осознанное потребление и продукты, в которых важны состав, вкус и польза.
        </p>

        <h2 className="text-lg font-semibold text-text pt-2">Наша история</h2>
        <p>
          В 2021 году мой отец решил отжимать масло для семьи. Купили первый ручной пресс
          и попробовали лён и кедровый орех. Домашнее масло оказалось совсем другим:
          вкуснее и ярче магазинного.
        </p>
        <p>
          Сначала за ним приходили друзья и знакомые, потом и новые гости. Хобби выросло
          в семейное дело. В июле 2023 года мы оборудовали мастерскую дома: поставили
          дополнительный пресс, маслостанцию, мельницу и дегидраторы.
        </p>

        <h2 className="text-lg font-semibold text-text pt-2">Чем отличается наше масло</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {OIL_TRAITS.map((item) => (
            <li
              key={item.title}
              className="rounded-[16px] border border-border bg-white p-4 min-w-0"
            >
              <div className="font-semibold text-text mb-1">{item.title}</div>
              <p className="text-sm">{item.text}</p>
            </li>
          ))}
        </ul>

        <h2 className="text-lg font-semibold text-text pt-2">Что мы производим</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-text">Сыродавленные масла</strong> — бережный механический отжим в бочонке
            при регулируемой температуре в помещении, до 20 градусов, без предварительного нагрева, рафинации и контакта с металлом.
            (семена, орехи, ядра).
          </li>
          <li>
            <strong className="text-text">Жмых и мука</strong> — то, что остаётся после
            отжима, тоже идёт в дело: для кухни и полезного рациона.
          </li>
          <li>
            <strong className="text-text">Натуральное мыло и косметика ручной работы</strong> —
            от кастильского на оливковом масле до ароматных сезонных рецептур.
          </li>
          <li>
            <strong className="text-text">Баттеры</strong> — мягкий уход за кожей.
          </li>
          <li>
            <strong className="text-text">Ферментированные напитки</strong> — живой
            натуральный продукт, который мы постепенно выводим для постоянных гостей.
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-text pt-2">Как мы работаем</h2>
        <p>
          Ассортимент масел живой: часть позиций всегда в наличии, часть — в очереди
          на отжим. Можно заказать нужный объём по прайсу и дождаться свежей партии.
          О наличии и новинках мы пишем в{" "}
          <a
            href={CONTACTS.socials.telegram}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Telegram-канале
          </a>
          .
        </p>
        <p>
          Кроме масел у нас есть мыло и косметика ручной работы. А ещё я занимаюсь
          банным ремеслом: приглашаем на{" "}
          <Link href="/banya" className="text-primary hover:underline">
            парение в бане
          </Link>
          {" "}и ведём отдельный{" "}
          <MessengerChoiceLink
            label="канал про бани"
            telegramHref={CONTACTS.socials.telegramBanya}
            maxHref={CONTACTS.socials.maxBanya}
          />
          .
        </p>

        <h2 className="text-lg font-semibold text-text pt-2">Где нас найти</h2>
        <p>
          {CONTACTS.address}. Телефон:{" "}
          <a href={`tel:${CONTACTS.phoneRaw}`} className="text-primary hover:underline">
            {CONTACTS.phone}
          </a>
          .
        </p>
        <ul className="space-y-2">
          <li>
            <a href={CONTACTS.socials.vk} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">ВКонтакте</a>
          </li>
          <li>
            <a href={CONTACTS.socials.instagram} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Instagram</a>
          </li>
          <li>
            <a href={CONTACTS.socials.youtube} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">YouTube</a>
          </li>
          <li>
            <a href={CONTACTS.socials.telegram} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Telegram</a>
          </li>
          <li>
            <a href={CONTACTS.socials.max} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">MAX</a>
          </li>
        </ul>
        <p>
          Будем рады знакомству и вашим вопросам.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <Link href="/products">
          <Button>Смотреть продукцию</Button>
        </Link>
        <Link href="/contacts">
          <Button variant="secondary">Связаться</Button>
        </Link>
      </div>

      <FaqSection items={HOME_FAQ} />
    </main>
  );
}
