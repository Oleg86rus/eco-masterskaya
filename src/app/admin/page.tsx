"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { useAuth } from "@/features/auth/model/auth-context";
import {
  ApiOrder,
  OrderItemStatus,
  fetchOrders,
  updateOrderItemStatus,
  updateOrderStatus,
} from "@/shared/api/orders";
import {
  ApiProduct,
  ApiBanyaService,
  fetchProducts,
  fetchBanyaServices,
} from "@/shared/api/catalog";
import { formatPrice } from "@/shared/lib/utils";
import { ApiError } from "@/shared/api/client";
import { SkeletonList } from "@/shared/ui/Skeleton";
import { statusLabel, ORDER_STATUS_HINT } from "@/shared/lib/order-status";
import { isProductOutOfStock } from "@/shared/lib/stock";

const STATUSES: OrderItemStatus[] = [
  "new",
  "confirmed",
  "processing",
  "ready",
  "done",
  "cancelled",
];

export default function AdminPage() {
  const { user, token, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [services, setServices] = useState<ApiBanyaService[]>([]);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [bulkStatus, setBulkStatus] = useState<OrderItemStatus>("confirmed");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [newOrderFlash, setNewOrderFlash] = useState(false);
  const knownIds = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [o, p, s] = await Promise.all([
        fetchOrders(token),
        fetchProducts({ all: true }),
        fetchBanyaServices(true),
      ]);
      const incoming = o.filter((x) => !knownIds.current.has(x._id) && knownIds.current.size > 0);
      if (incoming.length) {
        setNewOrderFlash(true);
        try {
          const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 880;
          gain.gain.value = 0.05;
          osc.start();
          setTimeout(() => {
            osc.stop();
            ctx.close();
          }, 200);
        } catch {
          /* ignore */
        }
        setTimeout(() => setNewOrderFlash(false), 4000);
      }
      knownIds.current = new Set(o.map((x) => x._id));
      setOrders(o);
      setProducts(p);
      setServices(s);
      setError("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Ошибка загрузки");
    }
  }, [token]);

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
    const t0 = setTimeout(() => {
      void load();
    }, 0);
    const t = setInterval(() => {
      void load();
    }, 30000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, [user, isAdmin, authLoading, router, load]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      const d = o.createdAt ? new Date(o.createdAt) : null;
      if (dateFrom && d && d < new Date(dateFrom)) return false;
      if (dateTo && d) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (d > to) return false;
      }
      return true;
    });
  }, [orders, statusFilter, dateFrom, dateTo]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const ordersToday = orders.filter(
    (o) => o.createdAt && new Date(o.createdAt) >= today
  ).length;
  const noPhoto = products.filter((p) => !p.images?.length).length;
  const lowStock = products.filter((p) => isProductOutOfStock(p)).length;

  const onItemStatus = async (orderId: string, itemId: string, status: OrderItemStatus) => {
    if (!token) return;
    try {
      const updated = await updateOrderItemStatus(orderId, itemId, { status }, token);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Ошибка");
    }
  };

  const onOrderStatus = async (orderId: string, status: OrderItemStatus) => {
    if (!token) return;
    try {
      const updated = await updateOrderStatus(
        orderId,
        { status, syncItems: true },
        token
      );
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Ошибка");
    }
  };

  const applyBulk = async () => {
    if (!token) return;
    const pairs: { orderId: string; itemId: string }[] = [];
    for (const o of filteredOrders) {
      for (const it of o.items || []) {
        const key = `${o._id}:${it._id}`;
        if (selected[key]) pairs.push({ orderId: o._id, itemId: it._id as string });
      }
    }
    if (!pairs.length) {
      alert("Выберите позиции галочками");
      return;
    }
    for (const { orderId, itemId } of pairs) {
      await onItemStatus(orderId, itemId, bulkStatus);
    }
    setSelected({});
  };

  if (authLoading || !user || !isAdmin) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10">
        <SkeletonList rows={4} />
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Админка" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2">Админ-панель</h1>
      <p className="text-text-secondary mb-4 break-words">
        Заказы, каталог и услуги. Опрос новых заявок каждые 30 сек.
      </p>

      {newOrderFlash && (
        <div className="mb-4 rounded-[12px] bg-primary text-white px-4 py-3 text-sm font-medium animate-pulse">
          Новая заявка! Проверьте список заказов.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-[16px] border border-border p-4">
          <div className="text-xs text-text-secondary">Заказов сегодня</div>
          <div className="text-2xl font-semibold text-primary">{ordersToday}</div>
        </div>
        <div className="bg-white rounded-[16px] border border-border p-4">
          <div className="text-xs text-text-secondary">Всего заказов</div>
          <div className="text-2xl font-semibold">{orders.length}</div>
        </div>
        <div className="bg-white rounded-[16px] border border-border p-4">
          <div className="text-xs text-text-secondary">Без фото</div>
          <div className="text-2xl font-semibold">{noPhoto}</div>
        </div>
        <div className="bg-white rounded-[16px] border border-border p-4">
          <div className="text-xs text-text-secondary">Нет в наличии</div>
          <div className="text-2xl font-semibold">{lowStock}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <Link
          href="/admin/crm"
          className="inline-flex items-center h-11 px-5 rounded-[12px] bg-primary text-white text-sm font-medium hover:bg-primary-hover"
        >
          CRM — заявки и склад
        </Link>
        <Link
          href="/admin/products"
          className="inline-flex items-center h-11 px-5 rounded-[12px] bg-primary text-white text-sm font-medium hover:bg-primary-hover"
        >
          Товары — добавить / изменить
        </Link>
        <Link
          href="/admin/banya"
          className="inline-flex items-center h-11 px-5 rounded-[12px] bg-primary text-white text-sm font-medium hover:bg-primary-hover"
        >
          Услуги парения
        </Link>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center h-11 px-5 rounded-[12px] border border-border text-sm font-medium bg-white"
        >
          Обновить
        </button>
      </div>

      {error && <p className="text-red-600 text-sm mb-4 break-words">{error}</p>}

      <section className="mb-10">
        <h2 className="font-semibold text-lg mb-3">Заказы</h2>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 mb-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-[10px] border border-border bg-white text-sm"
          >
            <option value="">Все статусы</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10 px-3 rounded-[10px] border border-border text-sm"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10 px-3 rounded-[10px] border border-border text-sm"
          />
          <select
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value as OrderItemStatus)}
            className="h-10 px-3 rounded-[10px] border border-border text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={applyBulk}
            className="h-10 px-4 rounded-[10px] bg-primary text-white text-sm font-medium"
          >
            Статус выбранным
          </button>
        </div>

        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-[16px] border border-border p-4 sm:p-5 min-w-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <div className="font-semibold break-words">
                    {order.customerName} · {order.customerPhone}
                    {order.createdAt &&
                      ` · ${new Date(order.createdAt).toLocaleString("ru-RU")}`}
                  </div>
                  <div className="text-xs text-text-secondary mt-1">
                    {ORDER_STATUS_HINT[order.status] || ""}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    {order.discountPercent ? (
                      <div className="text-xs text-text-secondary">скидка {order.discountPercent}%</div>
                    ) : null}
                    <span className="text-sm font-medium">{formatPrice(order.total)}</span>
                  </div>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      onOrderStatus(order._id, e.target.value as OrderItemStatus)
                    }
                    className="h-9 px-2 rounded-[8px] border border-border text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <ul className="space-y-2 border-t border-border pt-3">
                {(order.items || []).map((item) => {
                  const key = `${order._id}:${item._id}`;
                  return (
                    <li
                      key={item._id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm"
                    >
                      <label className="flex items-start gap-2 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={!!selected[key]}
                          onChange={(e) =>
                            setSelected((prev) => ({
                              ...prev,
                              [key]: e.target.checked,
                            }))
                          }
                          className="mt-1"
                        />
                        <span className="break-words">
                          {item.name}
                          {item.variantLabel ? ` (${item.variantLabel})` : ""} ×{" "}
                          {item.quantity} — {formatPrice(item.price * item.quantity)}
                        </span>
                      </label>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          onItemStatus(
                            order._id,
                            String(item._id),
                            e.target.value as OrderItemStatus
                          )
                        }
                        className="h-9 px-2 rounded-[8px] border border-border text-sm shrink-0"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {statusLabel(s)}
                          </option>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
              {order.comment && (
                <p className="text-xs text-text-secondary mt-2 break-words">
                  Комментарий: {order.comment}
                </p>
              )}
            </div>
          ))}
          {filteredOrders.length === 0 && (
            <p className="text-text-secondary text-sm">Нет заказов по фильтру</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-semibold text-lg mb-3">
          Товары ({products.length}) · Услуги ({services.length})
        </h2>
        <p className="text-sm text-text-secondary mb-2">
          Без фото: {noPhoto}. Управление — в разделах выше.
        </p>
      </section>
    </main>
  );
}
