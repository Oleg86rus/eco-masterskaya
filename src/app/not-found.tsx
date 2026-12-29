import Link from "next/link";
import Image from "next/image";
import { SITE_NAME } from "@/shared/lib/constants";

export default function NotFound() {
  return (
    <main className="max-w-lg mx-auto px-4 py-16 sm:py-24 text-center">
      <div className="flex justify-center mb-6">
        <Image
          src="/logo.png"
          alt={SITE_NAME}
          width={80}
          height={80}
          className="w-20 h-20 rounded-full object-cover"
        />
      </div>

      <p className="text-primary font-semibold text-sm tracking-wide mb-2">404</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mb-3 break-words">
        Страница не найдена
      </h1>
      <p className="text-text-secondary mb-8 leading-relaxed break-words">
        Такой страницы нет или адрес введён с ошибкой. Проверьте ссылку или
        перейдите в каталог — там всё на месте.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/"
          className="inline-flex items-center justify-center h-12 px-6 rounded-[12px] bg-primary text-white font-medium hover:bg-primary-hover transition-colors"
        >
          На главную
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center justify-center h-12 px-6 rounded-[12px] border border-primary text-primary font-medium hover:bg-primary/5 transition-colors"
        >
          Каталог продукции
        </Link>
        <Link
          href="/contacts"
          className="inline-flex items-center justify-center h-12 px-6 rounded-[12px] border border-border text-text font-medium hover:bg-white transition-colors"
        >
          Контакты
        </Link>
      </div>
    </main>
  );
}
