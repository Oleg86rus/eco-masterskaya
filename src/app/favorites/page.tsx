"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { useFavorites } from "@/features/favorites/model/favorites-context";
import { SafeImg } from "@/shared/ui/ProductImage";
import { Button } from "@/shared/ui/Button";
import { formatPrice } from "@/shared/lib/utils";
import { fetchProducts, type ApiProduct } from "@/shared/api/catalog";
import { OutOfStockOverlay } from "@/components/product/OutOfStockOverlay";
import { isProductOutOfStock } from "@/shared/lib/stock";

export default function FavoritesPage() {
  const { items, remove, clear, count } = useFavorites();
  const [products, setProducts] = useState<ApiProduct[]>([]);

  useEffect(() => {
    if (count === 0) return;
    let cancelled = false;
    fetchProducts()
      .then((list) => {
        if (!cancelled) setProducts(list);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [count]);

  const byId = useMemo(() => {
    const map = new Map<string, ApiProduct>();
    products.forEach((product) => map.set(product._id, product));
    return map;
  }, [products]);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Избранное" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold">Избранное</h1>
        {count > 0 && (
          <button type="button" onClick={clear} className="text-sm text-text-secondary hover:text-primary">
            Очистить всё
          </button>
        )}
      </div>

      {count === 0 ? (
        <div className="bg-white rounded-[16px] border border-border p-8 text-center">
          <p className="text-text-secondary mb-4">Пока ничего не добавлено</p>
          <Link href="/products">
            <Button>В каталог</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const product = byId.get(item.id);
            const outOfStock = product
              ? isProductOutOfStock(product, item.categorySlug)
              : false;
            return (
              <div
                key={item.id}
                className="relative bg-white rounded-[16px] border border-border overflow-hidden flex flex-col"
              >
                <Link href={`/products/${item.categorySlug}/${item.slug}`}>
                  <div className={outOfStock ? "opacity-55" : ""}>
                    <div className="aspect-square bg-cream">
                      <SafeImg src={item.image} alt={item.name} className="w-full h-full" />
                    </div>
                    <div className="p-4">
                      <div className="font-medium break-words">{item.name}</div>
                      {item.price != null && item.price > 0 && (
                        <div className="text-primary font-semibold mt-1">
                          {formatPrice(item.price)}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
                {outOfStock ? <OutOfStockOverlay /> : null}
                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Убрать
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
