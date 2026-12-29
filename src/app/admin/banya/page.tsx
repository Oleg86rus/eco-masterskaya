"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { useAuth } from "@/features/auth/model/auth-context";
import {
  ApiBanyaService,
  fetchBanyaServices,
  deleteBanyaService,
  updateBanyaService,
} from "@/shared/api/catalog";
import { formatPrice } from "@/shared/lib/utils";
import { applyDiscount } from "@/shared/lib/discount";
import { ApiError } from "@/shared/api/client";

export default function AdminBanyaPage() {
  const { user, token, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<ApiBanyaService[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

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
    if (token) {
      fetchBanyaServices(true)
        .then((data) => {
          if (!cancelled) setItems(data);
        })
        .catch((e) => {
          if (!cancelled) setError(e instanceof ApiError ? e.message : "Ошибка");
        });
    }
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, authLoading, token, router]);

  const onClearDiscount = async (id: string, name: string) => {
    if (!token) return;
    if (!confirm(`Убрать скидку с услуги «${name}»?`)) return;
    setBusy(id);
    try {
      const updated = await updateBanyaService(id, { discountPercent: 0 }, token);
      setItems((prev) => prev.map((item) => (item._id === id ? { ...item, ...updated } : item)));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Не удалось убрать скидку");
    } finally {
      setBusy(null);
    }
  };

  const onDelete = async (id: string, name: string) => {
    if (!token || !confirm(`Удалить услугу «${name}»?`)) return;
    setBusy(id);
    try {
      await deleteBanyaService(id, token);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Ошибка удаления");
    } finally {
      setBusy(null);
    }
  };

  if (authLoading || !user || !isAdmin) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10 text-center text-text-secondary">
        Проверка доступа…
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Админка", href: "/admin" },
          { label: "Парение" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold">Услуги парения</h1>
        <Link href="/admin/banya/new">
          <Button>Добавить услугу</Button>
        </Link>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((s) => (
          <div
            key={s._id}
            className="bg-white rounded-[16px] border border-border p-5 min-w-0"
          >
            <div className="font-semibold break-words mb-1">{s.name}</div>
            <div className="text-sm text-text-secondary mb-2">{s.duration}</div>
            <div className="text-primary font-semibold mb-3">
              {(() => {
                const sale = applyDiscount(s.price, s.discountPercent);
                return (
                  <>
                    {formatPrice(sale.current)}
                    {sale.hasDiscount ? (
                      <span className="ml-2 text-sm font-normal text-text-secondary line-through">
                        {formatPrice(sale.base)}
                      </span>
                    ) : null}
                    {sale.hasDiscount ? (
                      <span className="ml-2 text-sm font-medium">{sale.label}</span>
                    ) : null}
                  </>
                );
              })()}
            </div>
            <div className="text-xs text-text-secondary mb-3">
              {s.isActive !== false ? "Активна" : "Скрыта"}
            </div>
            <div className="flex gap-3 text-sm">
              <Link
                href={`/admin/banya/${s._id}`}
                className="text-primary hover:underline"
              >
                Изменить
              </Link>
              {applyDiscount(s.price, s.discountPercent).hasDiscount && (
                <button
                  type="button"
                  disabled={busy === s._id}
                  onClick={() => onClearDiscount(s._id, s.name)}
                  className="text-red-600 hover:underline disabled:opacity-50"
                >
                  Убрать скидку
                </button>
              )}
              <button
                type="button"
                disabled={busy === s._id}
                onClick={() => onDelete(s._id, s.name)}
                className="text-red-600 hover:underline disabled:opacity-50"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && !error && (
        <p className="text-text-secondary mt-4">
          Услуг пока нет.{" "}
          <Link href="/admin/banya/new" className="text-primary underline">
            Добавить
          </Link>
        </p>
      )}
    </main>
  );
}
