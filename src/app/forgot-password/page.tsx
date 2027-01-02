"use client";

import { useState } from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { forgotPasswordApi } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { validateEmail } from "@/shared/lib/field-validation";
import { ConsentCheckbox } from "@/shared/ui/ConsentCheckbox";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [delivery, setDelivery] = useState("");
  const [pending, setPending] = useState(false);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResetUrl("");
    setDelivery("");
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError ?? "");
    if (nextEmailError) return;
    if (!consent) {
      setConsentError("Отметьте согласие на обработку персональных данных");
      return;
    }
    setConsentError("");

    setPending(true);
    try {
      const res = await forgotPasswordApi(email, true);
      setMessage(res.message);
      if (res.resetUrl) setResetUrl(res.resetUrl);
      if (res.delivery) setDelivery(res.delivery);
    } catch (err) {
      const messageText = err instanceof ApiError ? err.message : "Не удалось отправить запрос";
      if (messageText.includes("email")) {
        setEmailError(messageText);
      } else {
        setError(messageText);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Вход", href: "/login" }, { label: "Восстановление пароля" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-3">Восстановление пароля</h1>
      <p className="text-sm text-text-secondary mb-6">
        Укажите email аккаунта. Мы пришлём ссылку, по которой можно задать новый пароль.
      </p>

      <form onSubmit={onSubmit} noValidate className="bg-white rounded-[16px] border border-border p-5 sm:p-6 space-y-4">
        <div>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
            }}
            placeholder="Email"
            autoComplete="email"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "forgot-email-error" : undefined}
            className={fieldClass(emailError, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="forgot-email-error" message={emailError} />
        </div>
        <ConsentCheckbox
          id="forgot-consent"
          checked={consent}
          onChange={(value) => {
            setConsent(value);
            setConsentError("");
          }}
          error={consentError}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-primary">{message}</p>}
        {resetUrl && (
          <p className="text-sm break-all">
            {delivery === "send_failed"
              ? "Письмо не отправилось. Откройте ссылку для нового пароля:"
              : "Почта на сервере пока не настроена. Откройте ссылку для нового пароля:"}{" "}
            <Link href={resetUrl.replace(/^https?:\/\/[^/]+/, "")} className="text-primary underline">
              задать новый пароль
            </Link>
          </p>
        )}
        <Button type="submit" fullWidth size="lg" disabled={pending}>
          {pending ? "Отправка…" : "Получить ссылку"}
        </Button>
      </form>

      <p className="mt-4 text-sm">
        <Link href="/login" className="text-primary hover:underline">
          Вернуться ко входу
        </Link>
      </p>
    </main>
  );
}
