"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { ApiCategory, ApiProduct, fetchCategories, fetchProducts } from "@/shared/api/catalog";
import { applyDiscount, productBasePrice } from "@/shared/lib/discount";
import { PriceTag } from "@/shared/ui/PriceTag";
import { ApiError } from "@/shared/api/client";
import { SkeletonGrid } from "@/shared/ui/Skeleton";
import { SafeImg } from "@/shared/ui/ProductImage";
import { FavoriteButton } from "@/features/favorites/ui/FavoriteButton";
import { PRODUCT_REVIEWS, PRODUCT_REVIEW_LINKS } from "@/shared/lib/product-reviews";
import { ProductBadges } from "@/components/product/ProductBadges";
import { OutOfStockOverlay } from "@/components/product/OutOfStockOverlay";
import { isProductOutOfStock, visibleShortDescription } from "@/shared/lib/stock";
import { getProductImages, getProductImageFit } from "@/shared/lib/product-images";
import { getProductImageAlt } from "@/shared/lib/product-seo-copy";

const CAT_RU: Record<string, string> = {
  oils: "Масла",
  soap: "Мыло",
  butters: "Баттеры",
  flour: "Мука",
  cake: "Жмых",
  drinks: "Напитки",
};

/** Цена карточки: без фильтра — минимальная, с фильтром объёма — цена этого объёма. */
function cardBasePrice(product: ApiProduct, volumeMl?: number) {
  if (volumeMl) {
    const variant = (product.variants || []).find((item) => item.volume === volumeMl);
    if (variant?.price) return variant.price;
  }
  return productBasePrice(product);
}

function inStock(product: ApiProduct, categorySlug: string) {
  if (isProductOutOfStock(product, categorySlug)) return false;
  if (product.fixedPrice && product.fixedPrice > 0) return true;
  return (product.variants || []).some((v) => v.inStock !== false && v.price > 0);
}

export default function CategoryPageClient() {
  const params = useParams();
  const categorySlug = String(params.category || "");
  const [cat, setCat] = useState<ApiCategory | null>(null);
  const [items, setItems] = useState<ApiProduct[]>([]);
  const [error, setError] = useState("");
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [onlyStock, setOnlyStock] = useState(false);
  const [volume, setVolume] = useState<string>("");
  const loading = loadedSlug !== categorySlug;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cats = await fetchCategories();
        const found = cats.find((c) => c.slug === categorySlug) || null;
        if (!cancelled) setCat(found);
        if (found) {
          const products = await fetchProducts({ category: found._id });
          if (!cancelled) setItems(products);
        } else if (!cancelled) {
          setItems([]);
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof ApiError ? e.message : "Ошибка загрузки");
      } finally {
        if (!cancelled) setLoadedSlug(categorySlug);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  const volumes = useMemo(() => {
    const set = new Set<number>();
    items.forEach((p) =>
      (p.variants || []).forEach((v) => {
        if (v.volume) set.add(v.volume);
      })
    );
    return Array.from(set).sort((a, b) => a - b);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((p) => {
      if (onlyStock && !inStock(p, categorySlug)) return false;
      if (volume) {
        const vol = Number(volume);
        const has = (p.variants || []).some((v) => v.volume === vol);
        if (!has) return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q)
      );
    });
  }, [items, search, onlyStock, volume, categorySlug]);

  const title = cat?.name || CAT_RU[categorySlug] || "Категория";
  const selectedVolume = volume ? Number(volume) : undefined;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Продукция", href: "/products" },
          { label: title },
        ]}
      />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2 break-words">{title}</h1>
      <p className="text-text-secondary mb-6 break-words">{cat?.description}</p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск в категории…"
          className="flex-1 h-11 px-4 rounded-[12px] border border-border bg-white focus:outline-none focus:border-primary min-w-0"
          aria-label="Поиск товаров"
        />
        <label className="inline-flex items-center gap-2 h-11 px-3 rounded-[12px] border border-border bg-white text-sm whitespace-nowrap cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyStock}
            onChange={(e) => setOnlyStock(e.target.checked)}
            className="h-4 w-4 shrink-0"
          />
          В наличии
        </label>
        {volumes.length > 0 && (
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="h-11 w-full sm:w-auto sm:min-w-[10.75rem] px-3 rounded-[12px] border border-border bg-white text-sm focus:outline-none focus:border-primary"
            aria-label="Объём"
          >
            <option value="">Все объёмы</option>
            {volumes.map((v) => (
              <option key={v} value={v}>
                {v} мл
              </option>
            ))}
          </select>
        )}
      </div>

      {loading && <SkeletonGrid count={6} />}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {!loading && filtered.length === 0 && !error && (
        <p className="text-text-secondary">
          {items.length ? "Ничего не найдено по фильтру." : "Товары скоро появятся."}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filtered.map((product) => {
          const basePrice = cardBasePrice(product, selectedVolume);
          const price = basePrice
            ? applyDiscount(basePrice, product.discountPercent).current
            : null;
          const outOfStock = isProductOutOfStock(product, categorySlug);
          return (
            <div
              key={product._id}
              className="group bg-white rounded-[16px] overflow-hidden border border-border ui-card-hover hover:shadow-md transition-shadow flex flex-col min-w-0 relative"
            >
              <div className="absolute top-3 right-3 z-10">
                <FavoriteButton
                  item={{
                    id: product._id,
                    slug: product.slug,
                    categorySlug,
                    name: product.name,
                    image: getProductImages(product.slug, product.images, categorySlug)[0],
                    price: price || undefined,
                  }}
                />
              </div>
              <Link
                href={`/products/${categorySlug}/${product.slug}`}
                className={`flex flex-col flex-1 min-w-0 ${outOfStock ? "opacity-55" : ""}`}
              >
                <div className="aspect-square bg-cream overflow-hidden relative">
                  <SafeImg
                    src={getProductImages(product.slug, product.images, categorySlug)[0]}
                    alt={getProductImageAlt(product.slug, product.name)}
                    className="w-full h-full"
                    fit={getProductImageFit(product.slug)}
                  />
                  <div className="absolute top-2 left-2 max-w-[70%]">
                    <ProductBadges
                      categorySlug={categorySlug}
                      productName={product.name}
                      max={2}
                    />
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-1 min-w-0">
                  <h3 className="font-semibold text-base sm:text-lg group-hover:text-primary transition-colors break-words">
                    {product.name}
                  </h3>
                  {visibleShortDescription(product.shortDescription) ? (
                    <p className="text-sm text-text-secondary mt-1 line-clamp-2 break-words">
                      {visibleShortDescription(product.shortDescription)}
                    </p>
                  ) : null}
                  <div className="mt-auto pt-3">
                    {price ? (
                      <PriceTag
                        price={basePrice}
                        discountPercent={product.discountPercent}
                        prefix={product.fixedPrice || selectedVolume ? "" : "от "}
                      />
                    ) : (
                      <span className="font-semibold text-primary">Цена по запросу</span>
                    )}
                  </div>
                </div>
              </Link>
              {outOfStock ? <OutOfStockOverlay /> : null}
            </div>
          );
        })}
      </div>

      {/* Краткие отзывы */}
      <section className="mt-12">
        <h2 className="text-lg sm:text-xl font-semibold mb-2">Отзывы покупателей</h2>
        <p className="text-sm text-text-secondary mb-4">
          Больше отзывов — на{" "}
          <a href={PRODUCT_REVIEW_LINKS.yandexReviews} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Яндекс.Картах</a>
          {" и "}
          <a href={PRODUCT_REVIEW_LINKS.twoGisReviews} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">2ГИС</a>.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRODUCT_REVIEWS.slice(0, 4).map((r, i) => (
            <blockquote key={i} className="bg-white rounded-[12px] border border-border p-4 text-sm">
              <p className="text-text-secondary line-clamp-4 break-words">«{r.text}»</p>
              <footer className="mt-2 text-xs text-primary font-medium">— {r.name} · {r.source}</footer>
            </blockquote>
          ))}
        </div>
      </section>
    </main>
  );
}
