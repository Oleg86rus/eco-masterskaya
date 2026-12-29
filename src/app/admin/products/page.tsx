"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { useAuth } from "@/features/auth/model/auth-context";
import {
  ApiProduct,
  ApiCategory,
  fetchProducts,
  fetchCategories,
  deleteProduct,
  updateProduct,
} from "@/shared/api/catalog";
import { formatPrice } from "@/shared/lib/utils";
import { applyDiscount, productBasePrice } from "@/shared/lib/discount";
import { isProductOutOfStock } from "@/shared/lib/stock";
import { ApiError } from "@/shared/api/client";
import { SkeletonForm } from "@/shared/ui/Skeleton";

type SortKey = "sortOrder" | "name" | "category" | "price" | "discount" | "status";
type SortDir = "asc" | "desc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "sortOrder", label: "По порядку на сайте" },
  { value: "name", label: "По названию" },
  { value: "category", label: "По категории" },
  { value: "price", label: "По цене" },
  { value: "discount", label: "По скидке" },
  { value: "status", label: "По статусу" },
];

function compareText(a: string, b: string) {
  return a.localeCompare(b, "ru", { sensitivity: "base" });
}

export default function AdminProductsPage() {
  const { user, token, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("sortOrder");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isAdmin) {
      router.replace("/cabinet");
      return;
    }
    let cancelled = false;
    (async () => {
      if (!token) return;
      try {
        const [p, c] = await Promise.all([
          fetchProducts({ all: true }),
          fetchCategories(true),
        ]);
        if (!cancelled) {
          setProducts(p);
          setCategories(c);
          setError("");
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : "Ошибка загрузки");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, authLoading, token, router]);

  const onClearDiscount = async (id: string, name: string) => {
    if (!token) return;
    if (!confirm(`Убрать скидку с товара «${name}»?`)) return;
    setBusy(id);
    try {
      const updated = await updateProduct(id, { discountPercent: 0 }, token);
      setProducts((prev) => prev.map((p) => (p._id === id ? { ...p, ...updated } : p)));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Не удалось убрать скидку");
    } finally {
      setBusy(null);
    }
  };

  const onDelete = async (id: string, name: string) => {
    if (!token) return;
    if (!confirm(`Удалить товар «${name}»?`)) return;
    setBusy(id);
    try {
      await deleteProduct(id, token);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Не удалось удалить");
    } finally {
      setBusy(null);
    }
  };

  const catName = (p: ApiProduct) =>
    typeof p.category === "object" && p.category ? p.category.name : "—";

  const catId = (p: ApiProduct) =>
    typeof p.category === "object" && p.category ? p.category._id : String(p.category || "");

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir(key === "price" || key === "discount" ? "desc" : "asc");
  };

  const visibleProducts = useMemo(() => {
    const list = categoryFilter
      ? products.filter((p) => catId(p) === categoryFilter)
      : products.slice();
    const dir = sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      let result = 0;
      if (sortKey === "name") result = compareText(a.name, b.name);
      else if (sortKey === "category") result = compareText(catName(a), catName(b)) || compareText(a.name, b.name);
      else if (sortKey === "price") {
        result =
          applyDiscount(productBasePrice(a), a.discountPercent).current -
          applyDiscount(productBasePrice(b), b.discountPercent).current;
      } else if (sortKey === "discount") {
        result = (a.discountPercent || 0) - (b.discountPercent || 0);
      } else if (sortKey === "status") {
        result = Number(a.isActive !== false) - Number(b.isActive !== false);
      } else {
        result = (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || compareText(a.name, b.name);
      }
      return result * dir;
    });
    return list;
  }, [products, categoryFilter, sortKey, sortDir]);

  const sortMark = (key: SortKey) => {
    if (sortKey !== key) return "";
    return sortDir === "asc" ? " ↑" : " ↓";
  };

  if (authLoading || !user || !isAdmin) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <SkeletonForm fields={3} />
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Админка", href: "/admin" },
          { label: "Товары" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold">Товары</h1>
        <Link href="/admin/products/new">
          <Button>Добавить товар</Button>
        </Link>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <label className="flex-1 text-sm">
          <span className="block mb-1 text-text-secondary">Категория</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-border bg-white"
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-1 text-sm">
          <span className="block mb-1 text-text-secondary">Сортировка</span>
          <select
            value={`${sortKey}:${sortDir}`}
            onChange={(e) => {
              const [key, dir] = e.target.value.split(":") as [SortKey, SortDir];
              setSortKey(key);
              setSortDir(dir);
            }}
            className="w-full h-11 px-3 rounded-[10px] border border-border bg-white"
          >
            {SORT_OPTIONS.flatMap((option) => [
              <option key={`${option.value}:asc`} value={`${option.value}:asc`}>
                {option.label} ↑
              </option>,
              <option key={`${option.value}:desc`} value={`${option.value}:desc`}>
                {option.label} ↓
              </option>,
            ])}
          </select>
        </label>
      </div>

      <div className="bg-white rounded-[16px] border border-border overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-3">
                <button type="button" onClick={() => toggleSort("name")} className="font-medium hover:text-primary">
                  Название{sortMark("name")}
                </button>
              </th>
              <th className="p-3">
                <button type="button" onClick={() => toggleSort("category")} className="font-medium hover:text-primary">
                  Категория{sortMark("category")}
                </button>
              </th>
              <th className="p-3">
                <button type="button" onClick={() => toggleSort("sortOrder")} className="font-medium hover:text-primary">
                  Порядок{sortMark("sortOrder")}
                </button>
              </th>
              <th className="p-3">
                <button type="button" onClick={() => toggleSort("price")} className="font-medium hover:text-primary">
                  Цена{sortMark("price")}
                </button>
              </th>
              <th className="p-3">
                <button type="button" onClick={() => toggleSort("discount")} className="font-medium hover:text-primary">
                  Скидка{sortMark("discount")}
                </button>
              </th>
              <th className="p-3">
                <button type="button" onClick={() => toggleSort("status")} className="font-medium hover:text-primary">
                  Статус{sortMark("status")}
                </button>
              </th>
              <th className="p-3">Действия</th>
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map((p) => {
              const sale = applyDiscount(productBasePrice(p), p.discountPercent);
              return (
                <tr key={p._id} className="border-b border-border/50">
                  <td className="p-3 break-words font-medium">{p.name}</td>
                  <td className="p-3">{catName(p)}</td>
                  <td className="p-3">{p.sortOrder ?? 0}</td>
                  <td className="p-3">
                    {sale.current > 0 ? (
                      <span>
                        {formatPrice(sale.current)}
                        {sale.hasDiscount ? (
                          <span className="ml-2 text-text-secondary line-through">{formatPrice(sale.base)}</span>
                        ) : null}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3">
                    {sale.hasDiscount ? (
                      <div className="flex flex-col gap-1">
                        <span className="text-primary font-medium">{sale.label}</span>
                        <button
                          type="button"
                          disabled={busy === p._id}
                          onClick={() => onClearDiscount(p._id, p.name)}
                          className="text-left text-red-600 hover:underline disabled:opacity-50"
                        >
                          Убрать
                        </button>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-col gap-1">
                      {p.isActive !== false ? (
                        <span className="text-primary">Активен</span>
                      ) : (
                        <span className="text-text-secondary">Скрыт</span>
                      )}
                      {isProductOutOfStock(p) ? (
                        <span className="text-text-secondary">Нет в наличии</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/products/${p._id}`}
                        className="text-primary hover:underline"
                      >
                        Изменить
                      </Link>
                      <button
                        type="button"
                        disabled={busy === p._id}
                        onClick={() => onDelete(p._id, p.name)}
                        className="text-red-600 hover:underline disabled:opacity-50"
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 && !error && (
          <p className="p-6 text-text-secondary text-center">
            Товаров пока нет.{" "}
            <Link href="/admin/products/new" className="text-primary underline">
              Добавить первый
            </Link>
          </p>
        )}
        {products.length > 0 && visibleProducts.length === 0 && (
          <p className="p-6 text-text-secondary text-center">В этой категории товаров нет.</p>
        )}
      </div>

      <p className="text-xs text-text-secondary mt-4">
        Категорий в системе: {categories.length}. Создайте категорию в разделе
        «Категории», если нужно.
      </p>
    </main>
  );
}
