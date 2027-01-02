"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { resetPasswordApi } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { PASSWORD_HINT, validatePassword } from "@/shared/lib/password";
import { firstError } from "@/shared/lib/field-validation";

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function readHashToken() {
  const raw = window.location.hash.replace(/^#/, "");
  return new URLSearchParams(raw).get("token") || "";
}

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const queryToken = params.get("token") || "";
  const hashToken = useSyncExternalStore(subscribeHash, readHashToken, () => "");
  const token = hashToken || queryToken;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!token) {
      setError("Ссылка восстановления неполная");
      return;
    }
    const next = {
      password: validatePassword(password) ?? undefined,
      confirm: !confirm.trim()
        ? "Повторите пароль"
        : password !== confirm
          ? "Пароли не совпадают"
          : undefined,
    };
    setErrors(next);
    if (firstError(next)) return;

    setPending(true);
    try {
      await resetPasswordApi(token, password);
      router.replace("/login");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Не удалось обновить пароль";
      if (message.includes("Пароль")) {
        setErrors({ password: message });
      } else {
        setError(message);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Вход", href: "/login" }, { label: "Новый пароль" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Новый пароль</h1>

      <form onSubmit={onSubmit} noValidate className="bg-white rounded-[16px] border border-border p-5 sm:p-6 space-y-4">
        <div>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="Новый пароль"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "reset-password-error" : undefined}
            className={fieldClass(errors.password, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="reset-password-error" message={errors.password} />
        </div>
        <div>
          <input
            type="password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              setErrors((prev) => ({ ...prev, confirm: undefined }));
            }}
            placeholder="Повторите пароль"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirm)}
            aria-describedby={errors.confirm ? "reset-confirm-error" : undefined}
            className={fieldClass(errors.confirm, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="reset-confirm-error" message={errors.confirm} />
        </div>
        <p className="text-xs text-text-secondary">{PASSWORD_HINT}</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" fullWidth size="lg" disabled={pending}>
          {pending ? "Сохранение…" : "Сохранить пароль"}
        </Button>
      </form>

      <p className="mt-4 text-sm">
        <Link href="/forgot-password" className="text-primary hover:underline">
          Запросить новую ссылку
        </Link>
      </p>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="max-w-md mx-auto px-4 py-10 text-sm text-text-secondary">Загрузка…</main>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
