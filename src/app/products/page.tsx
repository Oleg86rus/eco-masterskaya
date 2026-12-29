"use client";

import { FaqSection } from "@/shared/ui/FaqSection";
import { SkeletonGrid } from "@/shared/ui/Skeleton";
import { OILS_FAQ, SOAP_FAQ } from "@/shared/lib/faq";
import { PRODUCT_REVIEWS, PRODUCT_REVIEW_LINKS } from "@/shared/lib/product-reviews";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ProductImage } from "@/shared/ui/ProductImage";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { ApiCategory, ApiProduct, fetchCategories, fetchProducts } from "@/shared/api/catalog";
import { ApiError } from "@/shared/api/client";
import { OutOfStockOverlay } from "@/components/product/OutOfStockOverlay";
import { isProductOutOfStock } from "@/shared/lib/stock";

const CATEGORY_IMAGES: Record<string, string> = {
  oils: "/images/oils.jpg",
  soap: "/images/soap.jpg",
  butters: "/products/batter.jpg",
  flour: "/images/flour.jpg",
  cake: "/images/cake.jpg",
  drinks: "/images/drinks.jpg",
};

export default function ProductsPage() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([fetchCategories(), fetchProducts()])
      .then(([cats, items]) => {
        setCategories(cats);
        setProducts(items);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Не удалось загрузить категории. Запущен ли API?"))
      .finally(() => setLoading(false));
  }, []);

  const q = search.trim().toLowerCase();
  const found = q
    ? products.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q)
      )
    : [];

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Продукция" }]} />
      <div className="relative rounded-[20px] overflow-hidden mb-8 min-h-[160px] sm:min-h-[200px] flex items-end">
        <Image
          src="/images/hero-shelf.png"
          alt="Продукция Эко-мастерской"
          fill
          className="object-cover object-left"
          sizes="(max-width: 1152px) 100vw, 1152px"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 p-5 sm:p-8 text-white">
          <h1 className="text-2xl sm:text-3xl font-semibold mb-1 break-words">Продукция</h1>
          <p className="text-white/90 text-sm sm:text-base break-words">
            Натуральные продукты собственного производства
          </p>
        </div>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Поиск по продукции…"
        className="w-full h-11 px-4 mb-6 rounded-[12px] border border-border bg-white focus:outline-none focus:border-primary"
      />

      {q && (
        <div className="mb-8">
          <h2 className="font-semibold mb-3">Товары</h2>
          {found.length === 0 ? (
            <p className="text-sm text-text-secondary">Ничего не нашлось.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {found.map((p) => {
                const cat = typeof p.category === "object" ? p.category?.slug : "";
                return (
                  <Link
                    key={p._id}
                    href={cat ? `/products/${cat}/${p.slug}` : "/products"}
                    className="relative bg-white rounded-[12px] border border-border p-4 hover:shadow-md overflow-hidden"
                  >
                    <div className={isProductOutOfStock(p, cat) ? "opacity-55" : ""}>
                      <div className="font-medium">{p.name}</div>
                      <p className="text-sm text-text-secondary line-clamp-2 mt-1">{p.shortDescription}</p>
                    </div>
                    {isProductOutOfStock(p, cat) ? <OutOfStockOverlay /> : null}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!q && (
        <>
          {loading && <SkeletonGrid count={6} />}
          {error && <p className="text-red-600 text-sm break-words mb-4">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/products/${cat.slug}`}
                className="bg-white rounded-[16px] overflow-hidden border border-border hover:shadow-md transition-shadow min-w-0"
              >
                <div className="relative aspect-[16/10] bg-cream">
                  <ProductImage
                    src={CATEGORY_IMAGES[cat.slug] || "/images/hero-shelf.png"}
                    alt={cat.name}
                    fill
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <h2 className="text-lg sm:text-xl font-semibold text-primary mb-2 break-words">{cat.name}</h2>
                  <p className="text-text-secondary text-sm break-words">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* Отзывы о продукции */}
      <section className="mt-12">
        <h2 className="text-xl sm:text-2xl font-semibold mb-2">Отзывы покупателей</h2>
        <p className="text-sm text-text-secondary mb-6 break-words">
          Реальные отзывы с{" "}
          <a
            href={PRODUCT_REVIEW_LINKS.yandexReviews}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Яндекс.Карт
          </a>
          {" и "}
          <a
            href={PRODUCT_REVIEW_LINKS.twoGisReviews}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            2ГИС
          </a>
          .
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {PRODUCT_REVIEWS.map((r, i) => (
            <blockquote
              key={i}
              className="bg-white rounded-[16px] border border-border p-5 sm:p-6 min-w-0"
            >
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed break-words">
                «{r.text}»
              </p>
              <footer className="mt-3 flex items-center justify-between text-sm">
                <span className="font-medium text-primary">— {r.name}</span>
                <span className="text-xs text-text-secondary">{r.source}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <FaqSection items={[...OILS_FAQ, ...SOAP_FAQ]} title="Вопросы о продукции" />
    </main>
  );
}
