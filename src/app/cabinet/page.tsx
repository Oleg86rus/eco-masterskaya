"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { useAuth } from "@/features/auth/model/auth-context";
import { ApiOrder, fetchOrders } from "@/shared/api/orders";
import { formatPrice } from "@/shared/lib/utils";
import { ApiError } from "@/shared/api/client";
import { SkeletonList, SkeletonForm } from "@/shared/ui/Skeleton";
import { firstError, validateRequired } from "@/shared/lib/field-validation";
import { PASSWORD_HINT, validatePassword } from "@/shared/lib/password";

import { statusLabel } from "@/shared/lib/order-status";

export default function CabinetPage() {
  const { user, token, logout, changePassword, loading: authLoading, isAdmin } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [error, setError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<{ current?: string; next?: string }>({});
  const [passwordOk, setPasswordOk] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !token) {
      router.replace("/login");
      return;
    }
    fetchOrders(token)
      .then(setOrders)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Ошибка загрузки заказов"));
  }, [user, token, authLoading, router]);

  if (authLoading || !user) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <SkeletonForm fields={2} />
        <div className="mt-8"><SkeletonList rows={3} /></div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Личный кабинет" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold break-words">Личный кабинет</h1>
          <p className="text-text-secondary break-words">{user.name} · {user.email}</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && <Link href="/admin"><Button variant="secondary">Админка</Button></Link>}
          <Button variant="outline" onClick={() => { logout(); router.push("/"); }}>Выйти</Button>
        </div>
      </div>

      <section className="bg-white rounded-[16px] border border-border p-5 sm:p-6 mb-6">
        <h2 className="font-semibold text-lg mb-3">Профиль</h2>
        <ul className="text-sm space-y-1 text-text-secondary">
          <li>Имя: {user.name}</li>
          <li>Email: {user.email}</li>
          <li>Телефон: {user.phone || "—"}</li>
          <li>Роль: {user.role === "admin" || user.role === "manager" ? "Администратор" : "Клиент"}</li>
        </ul>
      </section>

      <section className="bg-white rounded-[16px] border border-border p-5 sm:p-6 mb-6">
        <h2 className="font-semibold text-lg mb-3">Смена пароля</h2>
        <form
          className="space-y-3"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            setPasswordOk("");
            const nextErrors = {
              current: validateRequired(currentPassword, "Укажите текущий пароль") ?? undefined,
              next:
                validatePassword(newPassword) ??
                (currentPassword && currentPassword === newPassword
                  ? "Новый пароль должен отличаться от текущего"
                  : undefined),
            };
            setPasswordErrors(nextErrors);
            if (firstError(nextErrors)) return;
            setPasswordPending(true);
            const res = await changePassword(currentPassword, newPassword);
            setPasswordPending(false);
            if (!res.ok) {
              const message = res.error ?? "Не удалось сменить пароль";
              if (message === "Текущий пароль неверный") {
                setPasswordErrors({ current: message });
                return;
              }
              if (message.includes("Пароль") || message.includes("пароль")) {
                setPasswordErrors({ next: message });
                return;
              }
              setPasswordErrors({ next: message });
              return;
            }
            setCurrentPassword("");
            setNewPassword("");
            setPasswordErrors({});
            setPasswordOk("Пароль обновлён");
          }}
        >
          <div>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setPasswordErrors((prev) => ({ ...prev, current: undefined }));
              }}
              placeholder="Текущий пароль"
              autoComplete="current-password"
              aria-invalid={Boolean(passwordErrors.current)}
              aria-describedby={passwordErrors.current ? "cabinet-current-password-error" : undefined}
              className={fieldClass(passwordErrors.current, "w-full h-12 px-4 rounded-[12px] bg-cream")}
              required
            />
            <FieldError id="cabinet-current-password-error" message={passwordErrors.current} />
          </div>
          <div>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setPasswordErrors((prev) => ({ ...prev, next: undefined }));
              }}
              placeholder="Новый пароль"
              autoComplete="new-password"
              aria-invalid={Boolean(passwordErrors.next)}
              aria-describedby={passwordErrors.next ? "cabinet-new-password-error" : undefined}
              className={fieldClass(passwordErrors.next, "w-full h-12 px-4 rounded-[12px] bg-cream")}
              required
            />
            <FieldError id="cabinet-new-password-error" message={passwordErrors.next} />
          </div>
          <p className="text-xs text-text-secondary">{PASSWORD_HINT}</p>
          {passwordOk && <p className="text-sm text-primary">{passwordOk}</p>}
          <Button type="submit" disabled={passwordPending}>
            {passwordPending ? "Сохранение…" : "Обновить пароль"}
          </Button>
        </form>
      </section>

      <section>
        <h2 className="font-semibold text-lg mb-4">Мои заявки</h2>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        {orders.length === 0 && !error ? (
          <div className="bg-white rounded-[16px] border border-border p-6 text-center">
            <p className="text-text-secondary mb-4">Заявок пока нет</p>
            <Link href="/products"><Button>В каталог</Button></Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-[16px] border border-border p-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="font-medium break-all">{order.orderNumber}</span>
                  <span className="text-sm px-2 py-1 rounded-lg bg-cream">{statusLabel(order.status)}</span>
                </div>
                <div className="text-sm text-text-secondary mb-2">{new Date(order.createdAt).toLocaleString("ru-RU")}</div>
                <ul className="text-sm space-y-1 mb-2">
                  {order.items.map((i) => (
                    <li key={i._id} className="break-words flex flex-wrap gap-2 justify-between">
                      <span>
                        {i.name}{i.variantLabel ? ` (${i.variantLabel})` : ""} × {i.quantity}
                      </span>
                      <span className="text-text-secondary">{statusLabel(i.status)}</span>
                    </li>
                  ))}
                </ul>
                {order.discountPercent ? (
                  <div className="text-sm text-text-secondary">
                    Сумма {formatPrice(order.subtotal || order.total)} · скидка {order.discountPercent}% (−{formatPrice(order.discountAmount || 0)})
                  </div>
                ) : null}
                <div className="font-semibold text-primary">{formatPrice(order.total)}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
