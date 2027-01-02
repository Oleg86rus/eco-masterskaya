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
          Это отдельное согласие. Оно не входит в текст оферты и не считается
          данным, пока посетитель сам не отметит его на форме сайта {SITE_NAME}.
          Оператор: {LEGAL.fullName} (ИНН {LEGAL.inn}, ОГРНИП {LEGAL.ogrnip}),
          адрес: {LEGAL.address}, тел. {LEGAL.phone}, e-mail: {LEGAL.email}.
        </p>
        <h2 className="text-lg font-semibold text-text">1. Какие формы относятся к согласию</h2>
        <p>
          Согласие отмечается отдельно на регистрации, при отправке заявки из
          корзины, на форме страницы «Контакты» и при запросе восстановления
          пароля.
        </p>
        <h2 className="text-lg font-semibold text-text">2. Перечень данных</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>регистрация: имя, email, пароль, телефон, если указан;</li>
          <li>восстановление пароля: email аккаунта;</li>
          <li>корзина: имя, телефон, email аккаунта, состав заказа, комментарий;</li>
          <li>контакты: имя, телефон, текст сообщения.</li>
        </ul>
        <h2 className="text-lg font-semibold text-text">3. Цели</h2>
        <p>
          Создание аккаунта и восстановление доступа; приём и подтверждение
          заявки; связь по заявке; ответ на обращение; учёт заказа сотрудниками
          мастерской. Согласие не даёт права на рекламную рассылку.
        </p>
        <h2 className="text-lg font-semibold text-text">4. Действия и получатели</h2>
        <p>
          Сбор, запись, хранение, уточнение, использование, передача сотрудникам
          мастерской и, если уведомления включены, в Telegram и MAX, отправка
          письма восстановления через почтовый сервер сайта, блокирование,
          удаление и уничтожение. Подробности — в{" "}
          <Link href="/legal/privacy" className="text-primary hover:underline">
            политике конфиденциальности
          </Link>
          .
        </p>
        <h2 className="text-lg font-semibold text-text">5. Срок и отзыв</h2>
        <p>
          Согласие действует до достижения целей обработки или до отзыва.
          Отозвать согласие можно письмом на {LEGAL.email}. Отзыв не отменяет
          обработку, которая нужна для уже оформленного заказа или прямо
          предусмотрена законом.
        </p>
        <p className="text-xs pt-4">Редакция согласия: 02.01.2027</p>
      </div>
    </main>
  );
}
