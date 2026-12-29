import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL, SITE_NAME } from "@/shared/lib/constants";

export const metadata: Metadata = {
  title: "Согласие на обработку персональных данных",
};

export default function ConsentPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <p className="text-sm text-text-secondary mb-2">
        <Link href="/" className="text-primary hover:underline">
          Главная
        </Link>
        {" / "}
        Согласие на обработку ПДн
      </p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">
        Согласие на обработку персональных данных
      </h1>
      <div className="space-y-4 text-text-secondary text-sm sm:text-base leading-relaxed break-words">
        <p>
          Настоящим я, оставляя заявку (заказ) на сайте {SITE_NAME} и/или
          направляя свои данные через формы обратной связи, даю согласие{" "}
          {LEGAL.fullName} (ИНН {LEGAL.inn}, ОГРНИП {LEGAL.ogrnip}), адрес:{" "}
          {LEGAL.address}, тел. {LEGAL.phone}, e-mail: {LEGAL.email} (далее — Оператор), на обработку
          моих персональных данных на следующих условиях.
        </p>
        <h2 className="text-lg font-semibold text-text">1. Перечень данных</h2>
        <p>
          Фамилия, имя, отчество (при указании); номер телефона; адрес
          электронной почты (при указании); иные сведения, добровольно
          указанные в формах и сообщениях.
        </p>
        <h2 className="text-lg font-semibold text-text">2. Цели</h2>
        <p>
          Обработка заявок и заказов; обратная связь; исполнение обязательств по
          договору; информирование о статусе заказа; исполнение требований
          законодательства РФ.
        </p>
        <h2 className="text-lg font-semibold text-text">3. Действия с данными</h2>
        <p>
          Сбор, запись, систематизация, накопление, хранение, уточнение
          (обновление, изменение), извлечение, использование, передача
          (предоставление, доступ) в объёме, необходимом для целей обработки,
          обезличивание, блокирование, удаление, уничтожение.
        </p>
        <h2 className="text-lg font-semibold text-text">4. Способ обработки</h2>
        <p>Смешанный (с использованием средств автоматизации и без них).</p>
        <h2 className="text-lg font-semibold text-text">5. Срок действия согласия</h2>
        <p>
          Согласие действует с момента предоставления данных до достижения
          целей обработки или отзыва согласия. Отзыв — по обращению к
          Оператору (телефон / контакты на Сайте).
        </p>
        <h2 className="text-lg font-semibold text-text">6. Политика</h2>
        <p>
          Порядок обработки изложен в{" "}
          <Link href="/legal/privacy" className="text-primary hover:underline">
            Политике конфиденциальности
          </Link>
          .
        </p>
        <p className="text-xs pt-4">Дата: 16.12.2026</p>
      </div>
    </main>
  );
}
