"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { ProductAddPanel } from "@/features/cart/ui/ProductAddPanel";
import { ApiProduct, fetchProduct, fetchProducts } from "@/shared/api/catalog";
import { ApiError } from "@/shared/api/client";
import { JsonLd } from "@/shared/ui/JsonLd";
import { SkeletonProductPage } from "@/shared/ui/Skeleton";
import { SafeImg } from "@/shared/ui/ProductImage";
import { FavoriteButton } from "@/features/favorites/ui/FavoriteButton";
import { ProductContactButtons } from "@/shared/ui/ProductContactButtons";
import { ProductGallery } from "@/shared/ui/ProductGallery";
import { PRODUCT_REVIEWS, PRODUCT_REVIEW_LINKS } from "@/shared/lib/product-reviews";
import { ProductBadges } from "@/components/product/ProductBadges";
import { OutOfStockOverlay } from "@/components/product/OutOfStockOverlay";
import { isProductOutOfStock, visibleShortDescription } from "@/shared/lib/stock";
import { VkEmbed } from "@/shared/ui/VkEmbed";
import { findProductClips } from "@/shared/lib/product-videos";
import { getNutrition } from "@/shared/lib/product-nutrition";
import { getShelfLifeText } from "@/shared/lib/shelf-life";
import { getProductDescription } from "@/shared/lib/product-descriptions";
import { getProductFaq } from "@/shared/lib/product-faq";
import { FaqSection } from "@/shared/ui/FaqSection";
import { getProductImages, getProductImageFit } from "@/shared/lib/product-images";
import { getProductImageAlt } from "@/shared/lib/product-seo-copy";
import {
  DECLARATION_NOTICE,
  COLD_PRESS_OIL_TEXT,
  PRODUCT_DECLARATIONS,
} from "@/shared/lib/product-content";
import {
  buildProductJsonLd,
  buildBreadcrumbJsonLd,
} from "@/shared/lib/product-seo";

export default function ProductPageClient() {
  const params = useParams();
  const category = String(params.category || "");
  const slug = String(params.slug || "");
  const [product, setProduct] = useState<ApiProduct | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState<ApiProduct[]>([]);

  useEffect(() => {
    fetchProduct(slug)
      .then(async (p) => {
        setProduct(p);
        try {
          const catId = typeof p.category === "object" ? p.category._id : p.category;
          if (catId) {
            const list = await fetchProducts({ category: String(catId) });
            setRelated(list.filter((x) => x._id !== p._id).slice(0, 4));
          }
        } catch {
          setRelated([]);
        }
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Товар не найден"))
      .finally(() => setLoading(false));
  }, [slug]);

  const CATEGORY_RU: Record<string, string> = {
    oils: "Масла",
    soap: "Мыло",
    butters: "Баттеры",
    flour: "Мука",
    cake: "Жмых",
    drinks: "Напитки",
  };

  const catName =
    product && typeof product.category === "object" && product.category?.name
      ? product.category.name
      : CATEGORY_RU[category] || "Категория";

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Продукция", href: "/products" },
          { label: catName, href: `/products/${category}` },
          { label: product?.name || "Товар" },
        ]}
      />

      {loading && <SkeletonProductPage />}
      {error && (
        <div className="py-10 text-center max-w-md mx-auto">
          <p className="text-red-600 mb-2">{error}</p>
          <p className="text-text-secondary text-sm mb-6">Товар удалён или адрес указан неверно.</p>
          <Link href={`/products/${category}`} className="text-primary hover:underline">
            ← К категории
          </Link>
          {" · "}
          <Link href="/products" className="text-primary hover:underline">
            Весь каталог
          </Link>
        </div>
      )}

      {product && (
        <>
        <JsonLd
          data={[
            buildProductJsonLd(product, category),
            buildBreadcrumbJsonLd([
              { name: "Главная", path: "/" },
              { name: "Продукция", path: "/products" },
              { name: catName, path: `/products/${category}` },
              { name: product.name },
            ]),
          ]}
        />
        <div className="grid md:grid-cols-2 gap-8 md:gap-10">
          <div className="relative min-w-0">
            <div className="absolute top-3 right-3 z-10">
              <FavoriteButton
                item={{
                  id: product._id,
                  slug: product.slug,
                  categorySlug: category,
                  name: product.name,
                  image: getProductImages(product.slug, product.images, category)[0],
                }}
              />
            </div>
            <div className={`relative ${isProductOutOfStock(product, category) ? "opacity-55" : ""}`}>
              <ProductGallery
                images={getProductImages(product.slug, product.images, category)}
                alt={getProductImageAlt(product.slug, product.name)}
                fit={getProductImageFit(product.slug)}
              />
              {isProductOutOfStock(product, category) ? <OutOfStockOverlay /> : null}
            </div>
            {(category === "oils" || product.composition) && (() => {
              const n = category === "oils" ? getNutrition(product.slug) : null;
              const shelf = category === "oils" ? getShelfLifeText(product.slug) : null;
              return (
                <div className="mt-4 space-y-4">
                  {n && (
                    <div className="bg-cream/40 rounded-[16px] border border-border p-5">
                      <h2 className="font-semibold text-lg mb-2">Пищевая ценность на 100 г</h2>
                      <dl className="grid grid-cols-2 gap-2 text-sm">
                        <div><dt className="text-text-secondary">Ккал</dt><dd className="font-medium">{n.kcal}</dd></div>
                        <div><dt className="text-text-secondary">Белки</dt><dd className="font-medium">{n.protein} г</dd></div>
                        <div><dt className="text-text-secondary">Жиры</dt><dd className="font-medium">{n.fat} г</dd></div>
                        <div><dt className="text-text-secondary">Углеводы</dt><dd className="font-medium">{n.carbs} г</dd></div>
                      </dl>
                      <p className="mt-2 text-xs text-text-secondary">На 100 г. Данные производителя.</p>
                    </div>
                  )}
                  {shelf && (
                    <div className="bg-cream/40 rounded-[16px] border border-border p-5">
                      <h2 className="font-semibold text-lg mb-2">Срок годности и хранение</h2>
                      <p className="text-text-secondary text-sm leading-relaxed">{shelf}</p>
                    </div>
                  )}
                  {product.composition && (
                    <div className="bg-cream/40 rounded-[16px] border border-border p-5">
                      <h2 className="font-semibold text-lg mb-2">Состав</h2>
                      <p className="text-text-secondary break-words">{product.composition}</p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold mb-2 break-words">{product.name}</h1>
            <ProductBadges
              categorySlug={category}
              productName={product.name}
              max={4}
              size="md"
              className="mb-4"
            />
            {visibleShortDescription(product.shortDescription) ? (
              <p className="text-text-secondary mb-6 break-words">
                {visibleShortDescription(product.shortDescription)}
              </p>
            ) : null}
            <ProductAddPanel product={product} />
            <ProductContactButtons productName={product.name} className="mt-6" />
            {(() => {
              const desc = getProductDescription(product.slug, product.description);
              return desc ? (
                <div className="mt-8">
                  <h2 className="font-semibold text-lg mb-2">Описание</h2>
                  <p className="text-text-secondary leading-relaxed break-words whitespace-pre-line">
                    {desc}
                  </p>
                </div>
              ) : null;
            })()}
            {category === "oils" && (() => {
              const clips = findProductClips(product.slug, product.name);
              return clips.length ? (
                <div className="mt-8">
                  <h2 className="font-semibold text-lg mb-3">Как мы отжимаем это масло</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {clips.map((clip) => (
                      <VkEmbed key={clip.id} oid={clip.oid} id={clip.id} title={clip.title} />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-text-secondary">Клипы процесса из сообщества ВКонтакте.</p>
                </div>
              ) : null;
            })()}

            {category === "oils" && (
              <>
                <div className="mt-8 bg-cream/40 rounded-[16px] border border-border p-5">
                  <h2 className="font-semibold text-lg mb-2">{COLD_PRESS_OIL_TEXT.title}</h2>
                  <p className="text-text-secondary text-sm leading-relaxed break-words whitespace-pre-line">
                    {COLD_PRESS_OIL_TEXT.full}
                  </p>
                </div>
                <div className="mt-6 bg-primary/5 border border-primary/20 rounded-[16px] p-5">
                  <h2 className="font-semibold text-lg mb-2 text-primary">{DECLARATION_NOTICE.title}</h2>
                  {PRODUCT_DECLARATIONS[slug] ? (
                    <p className="text-text-secondary text-sm leading-relaxed break-words">
                      {PRODUCT_DECLARATIONS[slug].product}. Номер декларации:{" "}
                      {PRODUCT_DECLARATIONS[slug].number}. Ссылка на запись в реестре
                      появится после сверки номера. Сейчас можно открыть опубликованный
                      документ.
                    </p>
                  ) : (
                    <p className="text-text-secondary text-sm leading-relaxed break-words">
                      Номер декларации именно для этого масла в материалах сайта не
                      указан. На сайте опубликованы декларации на горчичное масло,
                      кокосовое масло и смесь растительных масел.
                    </p>
                  )}
                  <Link href={DECLARATION_NOTICE.link} className="inline-block mt-3 text-primary text-sm hover:underline">
                    Смотреть документы →
                  </Link>
                </div>
              </>
            )}

            <p className="mt-6 text-xs text-text-secondary leading-relaxed">
              Информация о продукции носит ознакомительный характер и не заменяет
              консультацию специалиста.{" "}
              <Link href="/legal/renouncement" className="text-primary hover:underline">
                Важная информация
              </Link>
            </p>

            <FaqSection items={getProductFaq(product.slug, category)} className="mt-8" />

            <p className="mt-6 text-xs text-text-secondary leading-relaxed">
              <Link href={`/products/${category}`} className="text-primary text-sm hover:underline">
                ← Назад к категории
              </Link>
            </p>
          </div>
        </div>
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-semibold mb-4">Похожие товары</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {related.map((r) => (
                <Link
                  key={r._id}
                  href={`/products/${category}/${r.slug}`}
                  className="relative bg-white rounded-[16px] border border-border overflow-hidden hover:shadow-md"
                >
                  <div className={isProductOutOfStock(r, category) ? "opacity-55" : ""}>
                    <div className="aspect-square bg-cream">
                      <SafeImg
                        src={getProductImages(r.slug, r.images, category)[0]}
                        alt={getProductImageAlt(r.slug, r.name)}
                        className="w-full h-full"
                        fit={getProductImageFit(r.slug)}
                      />
                    </div>
                    <div className="p-3 text-sm font-medium break-words line-clamp-2">{r.name}</div>
                  </div>
                  {isProductOutOfStock(r, category) ? <OutOfStockOverlay /> : null}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Отзывы о продукции */}
        <section className="mt-12">
          <h2 className="text-xl font-semibold mb-2">Отзывы покупателей</h2>
          <p className="text-sm text-text-secondary mb-4">
            Больше отзывов — на{" "}
            <a href={PRODUCT_REVIEW_LINKS.yandexReviews} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Яндекс.Картах</a>
            {" и "}
            <a href={PRODUCT_REVIEW_LINKS.twoGisReviews} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">2ГИС</a>.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRODUCT_REVIEWS.slice(0, 3).map((r, i) => (
              <blockquote key={i} className="bg-white rounded-[12px] border border-border p-4 text-sm">
                <p className="text-text-secondary line-clamp-3 break-words">«{r.text}»</p>
                <footer className="mt-2 text-xs text-primary font-medium">— {r.name}</footer>
              </blockquote>
            ))}
          </div>
        </section>
        </>
      )}
    </main>
  );
}
