"use client";

import Link from "next/link";
import { PRODUCT_RATING, PRODUCT_REVIEW_LINKS } from "@/shared/lib/product-reviews";

/**
 * Верхняя информационная полоска в духе «Дома шоколада»:
 * собственное производство + декларации соответствия + рейтинг.
 */
export function TrustBar() {
  return (
    <div className="bg-primary text-white text-xs sm:text-sm">
      <div className="max-w-6xl mx-auto px-4 py-1.5 lg:py-2 flex items-center justify-between gap-3 lg:flex-wrap lg:gap-x-4 lg:gap-y-1">
        <div className="flex min-w-0 items-center gap-x-2 lg:flex-wrap lg:gap-x-3 lg:gap-y-1">
          <span className="font-medium truncate lg:whitespace-normal">
            <span className="lg:hidden">Своё производство</span>
            <span className="hidden lg:inline">Собственное производство</span>
          </span>
          <span className="hidden lg:inline text-white/60">·</span>
          <span className="hidden lg:inline">
            Масла задекларированы
            <span className="hidden xl:inline">
              {" "}
              (ЕАЭС N RU Д-RU.РА07.В.22665/24 и др.)
            </span>
          </span>
          <span className="text-white/50 lg:hidden">·</span>
          <span className="hidden lg:inline text-white/60">·</span>
          <a
            href={PRODUCT_REVIEW_LINKS.yandexReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center hover:underline whitespace-nowrap shrink-0"
          >
            <span className="text-amber-300">★</span> {PRODUCT_RATING.score}
            <span className="hidden lg:inline"> · {PRODUCT_RATING.count} отзывов</span>
          </a>
        </div>
        <div className="flex items-center gap-x-3 shrink-0">
          <Link
            href="/legal/declarations"
            className="inline-flex min-h-8 items-center underline underline-offset-2 hover:text-white/90 whitespace-nowrap"
          >
            <span className="lg:hidden">Документы</span>
            <span className="hidden lg:inline">Документы →</span>
          </Link>
          <Link
            href="/legal/renouncement"
            className="hidden lg:inline underline underline-offset-2 hover:text-white/90 whitespace-nowrap"
          >
            Важная информация →
          </Link>
        </div>
      </div>
    </div>
  );
}
