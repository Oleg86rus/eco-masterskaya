"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ProductImage } from "@/shared/ui/ProductImage";
import { JsonLd } from "@/shared/ui/JsonLd";
import { FaqSection } from "@/shared/ui/FaqSection";
import { HOME_FAQ } from "@/shared/lib/faq";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION } from "@/shared/lib/seo";
import { ApiCategory, ApiBanyaService, fetchCategories, fetchBanyaServices } from "@/shared/api/catalog";
import { PriceTag } from "@/shared/ui/PriceTag";
import { Skeleton } from "@/shared/ui/Skeleton";
import { VkEmbed } from "@/shared/ui/VkEmbed";
import { MAIN_PRESS_VIDEO, VK_CLIPS } from "@/shared/lib/product-videos";
import { getBanyaServiceImage } from "@/shared/lib/banya-images";
import { banyaPricePrefix } from "@/shared/lib/banya-description";
import { SafeImg } from "@/shared/ui/ProductImage";


const CATEGORY_IMAGES: Record<string, string> = {
  oils: "/images/oils.jpg",
  soap: "/images/soap.jpg",
  butters: "/products/batter.jpg",
  flour: "/images/flour.jpg",
  cake: "/images/cake.jpg",
  drinks: "/images/drinks.jpg",
};

export default function HomePageClient() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [services, setServices] = useState<ApiBanyaService[]>([]);
  const [loading, setLoading] = useState(true);
  const [clipPage, setClipPage] = useState(0);
  const clipsPerPage = 4;
  const clipPages = Math.ceil(VK_CLIPS.length / clipsPerPage);
  const visibleClips = VK_CLIPS.slice(clipPage * clipsPerPage, clipPage * clipsPerPage + clipsPerPage);

  useEffect(() => {
    Promise.all([
      fetchCategories().then(setCategories).catch(() => {}),
      fetchBanyaServices().then(setServices).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    inLanguage: "ru-RU",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/products?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <main>
      <JsonLd data={websiteLd} />
      <section className="relative min-h-[320px] sm:min-h-[420px] flex items-center overflow-hidden">
        <Image
          src="/images/hero-shelf.png"
          alt="Натуральное мыло, масла и уход Эко-мастерской"
          fill
          priority
          className="object-cover object-left"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/25" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 py-14 sm:py-20 w-full">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-semibold mb-4 tracking-tight break-words text-white max-w-xl">
            {SITE_NAME}
          </h1>
          <p className="text-base sm:text-xl text-white/90 mb-8 max-w-lg break-words">
            Живое сыродавленное масло • Натуральное мыло ручной работы • Парение в бане
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Link
              href="/products"
              className="inline-flex items-center justify-center h-12 px-6 sm:px-8 rounded-[12px] bg-white text-primary font-medium hover:bg-cream transition-colors"
            >
              Смотреть продукцию
            </Link>
            <Link
              href="/quiz"
              className="inline-flex items-center justify-center h-12 px-6 sm:px-8 rounded-[12px] border-2 border-white text-white font-medium hover:bg-white/10 transition-colors"
            >
              Какое масло выбрать
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl sm:text-3xl font-semibold text-center mb-6 sm:mb-8 break-words">
            Наша продукция
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {loading && Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-[16px] border border-border p-5"><Skeleton className="h-6 w-[70%] mb-2" /><Skeleton className="h-4 w-full" /></div>
          ))}
          {!loading && categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/products/${cat.slug}`}
                className="bg-white rounded-[16px] overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-border min-w-0"
              >
                <div className="relative aspect-[4/3] bg-cream">
                  <ProductImage
                    src={CATEGORY_IMAGES[cat.slug] || "/images/hero-shelf.png"}
                    alt={cat.name}
                    fill
                    sizes="(max-width:768px) 50vw, 33vw"
                  />
                </div>
                <div className="p-4 sm:p-5 text-center">
                  <div className="text-base sm:text-lg font-medium text-primary mb-1 break-words">{cat.name}</div>
                  <p className="text-xs sm:text-sm text-text-secondary break-words line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:py-14 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl sm:text-3xl font-semibold text-center mb-6 sm:mb-8 break-words">
            Услуги парения
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service._id}
                href={`/banya/${service.slug}`}
                className="rounded-[16px] border border-border overflow-hidden flex flex-col hover:shadow-md transition-shadow min-w-0"
              >
                {(() => {
                  const photo = getBanyaServiceImage(service.slug, service.images);
                  return photo ? (
                    <div className="aspect-[16/10] bg-cream overflow-hidden">
                      <SafeImg
                        src={photo.src}
                        alt={photo.alt || service.name}
                        className="w-full h-full"
                      />
                    </div>
                  ) : null;
                })()}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-base sm:text-lg font-semibold mb-2 break-words">{service.name}</h3>
                  <p className="text-sm text-text-secondary mb-4">{service.duration}</p>
                  <div className="mt-auto">
                    <PriceTag
                      price={service.price}
                      discountPercent={service.discountPercent}
                      masterPrice={service.masterPrice}
                      prefix={banyaPricePrefix(service.slug)}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/banya"
              className="inline-flex items-center justify-center h-12 px-8 rounded-[12px] bg-primary text-white font-medium hover:bg-primary-hover transition-colors"
            >
              Подробнее о парении
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl sm:text-3xl font-semibold text-center mb-3 break-words">
            Как мы отжимаем
          </h2>
          <p className="text-center text-text-secondary mb-8 max-w-2xl mx-auto text-sm sm:text-base">
            Бережный механический отжим в бочонке при регулируемой температуре в помещении, до 20 градусов — без предварительного нагрева и без контакта с металлом.
          </p>
          <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-center">
            <VkEmbed
              oid={MAIN_PRESS_VIDEO.oid}
              id={MAIN_PRESS_VIDEO.id}
              title={MAIN_PRESS_VIDEO.title}
            />
            <ul className="space-y-4 text-sm sm:text-base">
              <li className="flex gap-3">
                <span className="text-primary font-semibold shrink-0">1.</span>
                <span>Сырьё отбираем и сушим бережно — без химии.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-semibold shrink-0">2.</span>
                <span>Давим в бочонке на гидравлическом прессе при регулируемой температуре в помещении, до 20 градусов — не на шнеке.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-semibold shrink-0">3.</span>
                <span>Масло стекает сразу в стекло. Свежая партия — свежий вкус.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-semibold shrink-0">4.</span>
                <span>На маслах есть декларации соответствия.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:py-14">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl sm:text-3xl font-semibold text-center mb-3 break-words">
            Отжим и заготовка
          </h2>
          <p className="text-center text-text-secondary mb-6 text-sm sm:text-base">
            Клипы из сообщества ВКонтакте: отжим масел, шелушение и заготовка кедрового ореха.
          </p>
          <div className="relative">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {visibleClips.map((clip) => (
                <VkEmbed key={clip.id} oid={clip.oid} id={clip.id} title={clip.title} />
              ))}
            </div>
            {clipPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setClipPage((p) => (p - 1 + clipPages) % clipPages)}
                  className="w-11 h-11 rounded-full border border-border bg-white text-primary hover:bg-cream"
                  aria-label="Предыдущие клипы"
                >
                  ←
                </button>
                <div className="flex gap-1.5">
                  {Array.from({ length: clipPages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setClipPage(i)}
                      aria-label={`Страница ${i + 1}`}
                      className="inline-flex items-center justify-center w-8 h-8"
                    >
                      <span className={`w-2 h-2 rounded-full ${i === clipPage ? "bg-primary" : "bg-border"}`} />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setClipPage((p) => (p + 1) % clipPages)}
                  className="w-11 h-11 rounded-full border border-border bg-white text-primary hover:bg-cream"
                  aria-label="Следующие клипы"
                >
                  →
                </button>
              </div>
            )}
          </div>
          <p className="text-center mt-4 text-sm">
            <a
              href="https://vk.ru/eco_product_surgut"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Все клипы в сообществе →
            </a>
          </p>
        </div>
      </section>

      <section className="px-4 py-10 sm:py-14 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl sm:text-3xl font-semibold text-center mb-3 break-words">
            Кто отжимает
          </h2>
          <p className="text-center text-text-secondary mb-8 max-w-2xl mx-auto text-sm sm:text-base">
            Живое масло рождается в руках мастера, а не на конвейере.
          </p>
          <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-center">
            <div className="relative aspect-[4/3] rounded-[16px] overflow-hidden bg-cream flex items-center justify-center text-text-secondary text-sm">
              {/* Замените на фото мастера: /media/master.jpg */}
              Фото мастера — скоро
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Олег Потоцкий</h3>
              <p className="text-text-secondary text-sm sm:text-base leading-relaxed mb-4">
                Отжимаю масла в бочонке на гидравлическом прессе в Сургуте.
                Без нагрева и без контакта с металлом. Каждая партия — под заказ
                или из свежего наличия.
              </p>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li>• Сыродавленное масло — отжим в бочонке при регулируемой температуре в помещении, до 20 градусов</li>
                <li>• Натуральное мыло и баттеры ручной работы</li>
                <li>• Парение как спокойный ритуал</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 pb-12 sm:pb-16">
        <FaqSection items={HOME_FAQ} />
      </div>
    </main>
  );
}
