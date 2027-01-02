"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaqSection } from "@/shared/ui/FaqSection";
import { SkeletonList } from "@/shared/ui/Skeleton";
import { BANYA_FAQ } from "@/shared/lib/faq";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { ApiBanyaService, fetchBanyaServices } from "@/shared/api/catalog";
import { PriceTag } from "@/shared/ui/PriceTag";
import { CONTACTS } from "@/shared/lib/constants";
import { ApiError } from "@/shared/api/client";
import { VkEmbed } from "@/shared/ui/VkEmbed";
import {
  BANYA_GALLERY,
  BANYA_LINKS,
  BANYA_REVIEWS,
  BANYA_VIDEOS,
} from "@/shared/lib/banya-content";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";
import { banyaCardExcerpt, banyaPricePrefix } from "@/shared/lib/banya-description";
import { SafeImg } from "@/shared/ui/ProductImage";

export default function BanyaPage() {
  const [services, setServices] = useState<ApiBanyaService[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [videoPage, setVideoPage] = useState(0);
  const videosPerPage = 4;
  const videoPages = Math.ceil(BANYA_VIDEOS.length / videosPerPage);
  const visibleVideos = BANYA_VIDEOS.slice(
    videoPage * videosPerPage,
    videoPage * videosPerPage + videosPerPage
  );

  useEffect(() => {
    fetchBanyaServices()
      .then(setServices)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Ошибка загрузки"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <div className="relative h-52 sm:h-72 md:h-80 bg-primary overflow-hidden">
        <Image
          src="/images/banya-sauna.png"
          alt="Парная Эко-мастерской"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/55 to-primary/35" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold break-words">
            Парение
          </h1>
          <p className="mt-2 sm:mt-3 text-white/90 max-w-lg text-sm sm:text-base break-words">
            Мягкий пар, внимание к телу и банная культура в Сургуте. Познакомьтесь с
            баней заново.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: "Парение" }]} />

        <p className="text-text-secondary max-w-2xl mb-8 break-words leading-relaxed">
          Парение — не «погреться побыстрее», а продуманный ритм заходов, пара и
          отдыха. Работаем с вениками и травами, следим за нагрузкой и самочувствием.
          Гостям готовим свежевыжатые цитрусовые соки на шнековой соковыжималке —
          с минеральной газированной водой. Подробности атмосферы — в канале{" "}
          <a
            href={BANYA_LINKS.telegram}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Территория Пара
          </a>
          .
        </p>

        {/* Programs */}
        <h2 className="text-xl sm:text-2xl font-semibold mb-4">Программы</h2>
        {loading && <SkeletonList rows={3} />}
        {error && (
          <p className="text-red-600 text-sm mb-4">
            {error}. Запустите API и seed.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-12">
          {services.map((s) => (
            <Link
              key={s._id || s.slug}
              href={`/banya/${s.slug}`}
              className="block bg-white rounded-[16px] border border-border overflow-hidden hover:shadow-md transition-shadow ui-card-hover min-w-0"
            >
              {(() => {
                const photo = getBanyaServiceImage(s.slug, s.images);
                return photo ? (
                  <div className="aspect-[16/10] bg-cream overflow-hidden">
                    <SafeImg
                      src={photo.src}
                      alt={photo.alt || s.name}
                      className="w-full h-full"
                    />
                  </div>
                ) : null;
              })()}
              <div className="p-5 sm:p-6">
                <h3 className="text-lg font-semibold break-words">{s.name}</h3>
                <p className="text-sm text-text-secondary mt-1">{s.duration}</p>
                <div className="mt-2">
                  <PriceTag
                    price={s.price}
                    discountPercent={s.discountPercent}
                    masterPrice={s.masterPrice}
                    prefix={banyaPricePrefix(s.slug)}
                  />
                </div>
                <p className="text-sm text-text-secondary mt-3 line-clamp-3 break-words">
                  {banyaCardExcerpt(s.description)}
                </p>
                <span className="inline-block mt-4 text-sm text-primary font-medium">
                  Подробнее →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <h2 className="text-xl sm:text-2xl font-semibold mb-4">Видео парения</h2>
        <p className="text-sm text-text-secondary mb-6">
          Девичник, подготовка парной, отзывы гостей — из сообщества ВКонтакте.
        </p>
        <div className="mb-12">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {visibleVideos.map((v) => (
              <VkEmbed key={`${v.oid}-${v.id}`} oid={v.oid} id={v.id} title={v.title} />
            ))}
          </div>
          {videoPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-4">
              <button
                type="button"
                onClick={() => setVideoPage((p) => (p - 1 + videoPages) % videoPages)}
                className="w-11 h-11 rounded-full border border-border bg-white text-primary hover:bg-cream"
                aria-label="Предыдущие видео"
              >
                ←
              </button>
              <div className="flex gap-1.5">
                {Array.from({ length: videoPages }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setVideoPage(i)}
                    aria-label={`Страница ${i + 1}`}
                    className="inline-flex items-center justify-center w-8 h-8"
                  >
                    <span className={`w-2 h-2 rounded-full ${i === videoPage ? "bg-primary" : "bg-border"}`} />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setVideoPage((p) => (p + 1) % videoPages)}
                className="w-11 h-11 rounded-full border border-border bg-white text-primary hover:bg-cream"
                aria-label="Следующие видео"
              >
                →
              </button>
            </div>
          )}
        </div>

        {/* Gallery */}
        <h2 className="text-xl sm:text-2xl font-semibold mb-4">Атмосфера</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 mb-12">
          {BANYA_GALLERY.map((img) => (
            <div
              key={img.src}
              className="relative aspect-[4/3] rounded-[12px] overflow-hidden bg-cream"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover hover:scale-105 transition-transform duration-500"
                sizes="(max-width:768px) 50vw, 33vw"
              />
            </div>
          ))}
        </div>

        {/* Reviews */}
        <h2 className="text-xl sm:text-2xl font-semibold mb-2">Отзывы гостей</h2>
        <p className="text-sm text-text-secondary mb-6 break-words">
          Живые впечатления после парения. Больше отзывов — в{" "}
          <a
            href={BANYA_LINKS.twoGis}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            2ГИС
          </a>
          .
        </p>
        <div className="grid gap-4 md:grid-cols-2 mb-12">
          {BANYA_REVIEWS.map((r, i) => (
            <blockquote
              key={i}
              className="bg-white rounded-[16px] border border-border p-5 sm:p-6 min-w-0"
            >
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed break-words">
                «{r.text}»
              </p>
              <footer className="mt-3 text-sm font-medium text-primary">
                — {r.name}
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Map & contacts for banya */}
        <h2 className="text-xl sm:text-2xl font-semibold mb-4">Где мы</h2>
        <div className="grid gap-4 lg:grid-cols-2 mb-12">
          <div className="bg-white rounded-[16px] border border-border overflow-hidden min-w-0">
            <div className="relative w-full aspect-[16/11] bg-cream">
              <iframe
                title="Эко-мастерская на карте"
                src={
                  CONTACTS.yandexMapsEmbed ||
                  "https://yandex.ru/map-widget/v1/?ll=73.3459%2C61.2702&z=16&pt=73.3459,61.2702,pm2rdm&l=map&lang=ru_RU"
                }
                className="absolute inset-0 w-full h-full border-0"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <div className="p-4 flex flex-wrap gap-3 text-sm">
              <a
                href={BANYA_LINKS.yandexMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Яндекс.Карты
              </a>
              <a
                href={BANYA_LINKS.twoGis}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                2ГИС
              </a>
              <span className="text-text-secondary break-words">
                {CONTACTS.address}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6 space-y-4">
            <h3 className="font-semibold text-lg">Каналы о парении</h3>
            <div className="flex flex-col gap-2">
              <a
                href={BANYA_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline break-all"
              >
                Telegram: t.me/parterritory
              </a>
              <a
                href={BANYA_LINKS.vk}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline break-all"
              >
                ВКонтакте: vk.ru/parterritory
              </a>
              <a
                href={BANYA_LINKS.max}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline break-all"
              >
                MAX: max.ru/channel_territoryapara
              </a>
            </div>
            <p className="text-sm text-text-secondary break-words">
              Телефон:{" "}
              <a href={`tel:${CONTACTS.phoneRaw}`} className="text-primary hover:underline">
                {CONTACTS.phone}
              </a>
            </p>
          </div>
        </div>

        <FaqSection items={BANYA_FAQ} />

        <div className="mt-10 bg-white rounded-[16px] border border-border p-6 sm:p-8 text-center">
          <h2 className="text-xl font-semibold mb-3 break-words">Записаться</h2>
          <p className="text-text-secondary mb-6 max-w-md mx-auto break-words">
            Выберите программу или напишите — согласуем формат, время и пожелания.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
            <Link href="/contacts">
              <Button size="lg">Оставить заявку</Button>
            </Link>
            <a href={BANYA_LINKS.telegram} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="secondary">
                Telegram
              </Button>
            </a>
            <a href={BANYA_LINKS.max} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="secondary">
                MAX
              </Button>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
