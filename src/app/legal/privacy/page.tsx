import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL, SITE_NAME } from "@/shared/lib/constants";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10 prose-legal">
      <p className="text-sm text-text-secondary mb-2">
        <Link href="/" className="text-primary hover:underline">
          Главная
        </Link>
        {" / "}
        Политика конфиденциальности
      </p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">
        Политика конфиденциальности
      </h1>
      <div className="space-y-4 text-text-secondary text-sm sm:text-base leading-relaxed break-words">
        <p>
          Настоящая Политика конфиденциальности определяет порядок обработки и
          защиты персональных данных пользователей сайта {SITE_NAME} (далее —
          Сайт).
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">1. Оператор данных</h2>
        <p>
          Оператор персональных данных: {LEGAL.fullName}
          <br />
          ИНН: {LEGAL.inn}
          <br />
          ОГРНИП: {LEGAL.ogrnip}
          <br />
          Адрес: {LEGAL.address}
          <br />
          Телефон: {LEGAL.phone}
          <br />
          Email: {LEGAL.email}
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">2. Какие данные обрабатываются</h2>
        <p>Мы можем обрабатывать:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>имя, номер телефона, адрес электронной почты — при заявке или заказе;</li>
          <li>состав заказа, комментарии к заявке;</li>
          <li>технические данные (IP-адрес, cookies, данные браузера) — для работы Сайта.</li>
        </ul>
        <h2 className="text-lg font-semibold text-text pt-2">3. Цели обработки</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>обработка заявок и заказов, связь с пользователем;</li>
          <li>исполнение договора купли-продажи / оказания услуг;</li>
          <li>улучшение работы Сайта, аналитика посещаемости (при наличии);</li>
          <li>исполнение требований законодательства РФ.</li>
        </ul>
        <h2 className="text-lg font-semibold text-text pt-2">4. Правовые основания</h2>
        <p>
          Обработка осуществляется на основании согласия субъекта персональных
          данных, необходимости исполнения договора и требований Федерального
          закона от 27.07.2006 № 152-ФЗ «О персональных данных».
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">5. Передача третьим лицам</h2>
        <p>
          Данные не продаются. Передача возможна только исполнителям, необходимым
          для доставки/связи (например, служба доставки), либо по требованию
          уполномоченных органов в случаях, предусмотренных законом.
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">6. Cookies</h2>
        <p>
          Сайт может использовать файлы cookie для корректной работы корзины,
          авторизации и удобства навигации. Вы можете ограничить cookie в
          настройках браузера.
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">7. Права пользователя</h2>
        <p>
          Вы вправе запросить уточнение, блокирование или удаление своих
          персональных данных, отозвать согласие на обработку, направив обращение
          по телефону {LEGAL.phone} или через форму на странице «Контакты».
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">8. Срок хранения</h2>
        <p>
          Данные хранятся в течение срока, необходимого для целей обработки, и
          сроков, установленных законодательством РФ (в том числе для документов
          бухгалтерского и налогового учёта).
        </p>
        <h2 className="text-lg font-semibold text-text pt-2">9. Изменения</h2>
        <p>
          Политика может обновляться. Актуальная версия всегда доступна на этой
          странице. Дата публикации: 16.12.2026.
        </p>
        <p className="text-xs pt-4">
          Документ носит информационный характер. При необходимости согласуйте
          формулировки с юристом.
        </p>
      </div>
    </main>
  );
}
