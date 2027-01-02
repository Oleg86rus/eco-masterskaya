"use client";

import { useMemo, useState } from "react";
import { ApiProduct } from "@/shared/api/catalog";
import { AddToCartButton } from "./AddToCartButton";
import { formatPrice } from "@/shared/lib/utils";
import { applyDiscount } from "@/shared/lib/discount";
import { PriceTag } from "@/shared/ui/PriceTag";
import { PRODUCT_RATING, PRODUCT_REVIEW_LINKS } from "@/shared/lib/product-reviews";
import { isProductOutOfStock, OUT_OF_STOCK_LABEL } from "@/shared/lib/stock";

interface Props {
  product: ApiProduct;
}

export function ProductAddPanel({ product }: Props) {
  const variants = useMemo(() => product.variants || [], [product.variants]);
  const hasFixed = typeof product.fixedPrice === "number" && product.fixedPrice > 0;
  const [selectedId, setSelectedId] = useState(
    hasFixed ? null : variants.find((v) => v.price > 0)?._id ?? variants[0]?._id ?? null
  );

  const selected = useMemo(
    () => variants.find((v) => v._id === selectedId),
    [variants, selectedId]
  );

  const basePrice = hasFixed ? product.fixedPrice! : selected?.price ?? 0;
  const price = applyDiscount(basePrice, product.discountPercent).current;
  const variantLabel = selected
    ? selected.volume
      ? `${selected.volume} мл`
      : selected.weight
        ? `${selected.weight} г`
        : undefined
    : undefined;

  const categorySlug =
    typeof product.category === "object" && product.category
      ? product.category.slug
      : String(product.category || "");
  const outOfStock = isProductOutOfStock(product, categorySlug);

  return (
    <div>
      {!hasFixed && variants.length > 0 && (
        <div className="mb-6">
          <div className="text-sm font-medium mb-2">Объём / вес</div>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const label = v.volume ? `${v.volume} мл` : v.weight ? `${v.weight} г` : "—";
              const active = v._id === selectedId;
              return (
                <button
                  key={v._id}
                  type="button"
                  onClick={() => setSelectedId(v._id)}
                  className={`min-h-11 px-3 py-2 rounded-[12px] border text-sm transition-colors ${
                    active
                      ? "border-primary text-primary bg-primary/5"
                      : "border-border hover:border-primary"
                  }`}
                >
                  {label}
                  {v.price > 0 && (
                    <span className="ml-1 text-text-secondary">
                      — {formatPrice(applyDiscount(v.price, product.discountPercent).current)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-2">
        <PriceTag price={basePrice} discountPercent={product.discountPercent} size="lg" />
      </div>

      <a
        href={PRODUCT_REVIEW_LINKS.yandexReviews}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-sm text-primary hover:underline mb-4"
      >
        <span className="text-amber-500">★★★★★</span>
        <span className="font-medium">{PRODUCT_RATING.score}</span>
        <span className="text-text-secondary">· {PRODUCT_RATING.count} отзывов</span>
      </a>

      {outOfStock ? (
        <p className="rounded-[12px] border border-border bg-cream px-4 py-3 text-sm font-medium text-primary">
          {OUT_OF_STOCK_LABEL}
        </p>
      ) : (
        <AddToCartButton
          type="product"
          refId={product._id}
          slug={product.slug}
          name={product.name}
          price={price}
          href={`/products/${categorySlug}/${product.slug}`}
          variantLabel={variantLabel}
          variantId={selected?._id}
          categoryId={categorySlug}
        />
      )}
    </div>
  );
}
