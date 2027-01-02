"use client";

import { useState } from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { useCart } from "@/features/cart/model/cart-context";
import { useAuth } from "@/features/auth/model/auth-context";
import { createOrder } from "@/shared/api/orders";
import { ApiError } from "@/shared/api/client";
import { formatPrice } from "@/shared/lib/utils";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { firstError, validateName, validatePhone } from "@/shared/lib/field-validation";
import { ConsentCheckbox } from "@/shared/ui/ConsentCheckbox";

export default function CartPage() {
  const { items, total, updateQuantity, removeItem, clear } = useCart();
  const { user, token } = useAuth();
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const name = nameDraft ?? user?.name ?? "";
  const phone = phoneDraft ?? user?.phone ?? "";
  const [comment, setComment] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const next = {
      name: validateName(name) ?? undefined,
      phone: validatePhone(phone) ?? undefined,
      consent: consent ? undefined : "Отметьте согласие на обработку персональных данных",
    };
    setFieldErrors(next);
    if (firstError(next)) return;
    if (items.length === 0) {
      setError("Корзина пуста");
      return;
    }
    setPending(true);
    try {
      const order = await createOrder(
        {
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerEmail: user?.email,
          comment: comment.trim() || undefined,
          personalDataConsent: true,
          items: items.map((i) => ({
            type: i.type,
            product: i.type === "product" ? i.refId : undefined,
            service: i.type === "service" ? i.refId : undefined,
            variantId: i.variantId,
            name: i.name,
            variantLabel: i.variantLabel,
            price: i.price,
            quantity: i.quantity,
          })),
        },
        token
      );
      clear();
      setDone(order.orderNumber || order._id);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Не удалось отправить заказ. Проверьте, что API запущен.";
      if (message.includes("телефон") || message.includes("Телефон")) {
        setFieldErrors({ phone: message });
      } else if (message.includes("имя") || message.includes("customerName")) {
        setFieldErrors({ name: "Укажите имя" });
      } else {
        setError(message);
      }
    } finally {
      setPending(false);
    }
  };

  if (done) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
        <Breadcrumbs items={[{ label: "Корзина" }]} />
        <div className="bg-white rounded-[16px] border border-border p-6 sm:p-8 text-center">
          <h1 className="text-2xl font-semibold mb-3">Заявка отправлена</h1>
          <p className="text-text-secondary mb-2">Номер: <strong>{done}</strong></p>
          <p className="text-text-secondary mb-6 break-words">
            Заявка сохранена на сервере. Мы свяжемся с вами для подтверждения.
            Цена заявки — цена на сайте в момент отправки. Условия заказа и возврата — в{" "}
            <Link href="/legal/offer" className="text-primary hover:underline">
              публичной оферте
            </Link>
            .
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/products"><Button>В каталог</Button></Link>
            <Link href="/cabinet"><Button variant="secondary">Личный кабинет</Button></Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Корзина" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">Корзина</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-[16px] border border-border p-6 sm:p-8 text-center">
          <p className="text-text-secondary mb-6">Корзина пуста</p>
          <Link href="/products"><Button size="lg">Перейти в каталог</Button></Link>
        </div>
      ) : (
        <div className="space-y-6">
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="bg-white rounded-[16px] border border-border p-4 flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
                <div className="flex-1 min-w-0">
                  <Link href={item.href} className="font-medium hover:text-primary break-words">{item.name}</Link>
                  <div className="text-sm text-text-secondary">
                    {item.type === "service" ? "Услуга" : "Товар"}
                    {item.variantLabel ? ` · ${item.variantLabel}` : ""}
                  </div>
                  <div className="text-primary font-semibold mt-1">{formatPrice(item.price)}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" className="w-9 h-9 rounded-lg border border-border" onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button type="button" className="w-9 h-9 rounded-lg border border-border" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  <button type="button" className="ml-2 text-sm text-text-secondary hover:text-red-600" onClick={() => removeItem(item.id)}>Удалить</button>
                </div>
              </li>
            ))}
          </ul>

          <div className="text-xl font-semibold">
            Итого: <span className="text-primary">{formatPrice(total)}</span>
          </div>

          <form onSubmit={submit} noValidate className="bg-white rounded-[16px] border border-border p-5 sm:p-6 space-y-4">
            <h2 className="font-semibold text-lg">Оформление заявки</h2>
            <div>
              <input
                value={name}
                onChange={(e) => {
                  setNameDraft(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Ваше имя *"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "cart-name-error" : undefined}
                className={fieldClass(fieldErrors.name, "w-full h-12 px-4 rounded-[12px] bg-cream min-w-0")}
                required
              />
              <FieldError id="cart-name-error" message={fieldErrors.name} />
            </div>
            <div>
              <input
                value={phone}
                onChange={(e) => {
                  setPhoneDraft(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="Телефон +7 900 000-00-00 *"
                inputMode="tel"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? "cart-phone-error" : undefined}
                className={fieldClass(fieldErrors.phone, "w-full h-12 px-4 rounded-[12px] bg-cream min-w-0")}
                required
              />
              <FieldError id="cart-phone-error" message={fieldErrors.phone} />
            </div>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Комментарий" rows={3} className="w-full px-4 py-3 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary resize-none min-w-0" />
            <ConsentCheckbox
              id="cart-consent"
              checked={consent}
              onChange={(value) => {
                setConsent(value);
                setFieldErrors((prev) => ({ ...prev, consent: undefined }));
              }}
              error={fieldErrors.consent}
            />
            <p className="text-sm text-text-secondary">
              Отправляя заявку, вы принимаете{" "}
              <Link href="/legal/offer" className="text-primary hover:underline">
                публичную оферту
              </Link>
              . Цена — та, что указана на сайте в момент отправки.
            </p>
            {error && <p className="text-sm text-red-600 break-words">{error}</p>}
            <Button type="submit" fullWidth size="lg" disabled={pending}>
              {pending ? "Отправка…" : "Оставить заявку"}
            </Button>
            <p className="text-xs text-text-secondary">Заявка уходит на сервер API. Оплата на сайте пока отключена.</p>
          </form>
        </div>
      )}
    </main>
  );
}
