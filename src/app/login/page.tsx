"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { useAuth } from "@/features/auth/model/auth-context";
import { firstError, validateEmail, validateRequired } from "@/shared/lib/field-validation";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "admin" || user.role === "manager" ? "/admin" : "/cabinet");
    }
  }, [user, loading, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const next = {
      email: validateEmail(email) ?? undefined,
      password: validateRequired(password, "Укажите пароль") ?? undefined,
    };
    setErrors(next);
    if (firstError(next)) return;

    setPending(true);
    const res = await login(email, password);
    setPending(false);
    if (!res.ok) {
      const message = res.error ?? "Ошибка входа";
      if (message === "Неверный email или пароль") {
        setErrors({
          email: "Проверьте email",
          password: message,
        });
        return;
      }
      setFormError(message);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Вход" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Вход</h1>

      <form onSubmit={onSubmit} noValidate className="bg-white rounded-[16px] border border-border p-5 sm:p-6 space-y-4">
        <div>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="Email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={fieldClass(errors.email, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="login-email-error" message={errors.email} />
        </div>
        <div>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="Пароль"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            className={fieldClass(errors.password, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="login-password-error" message={errors.password} />
        </div>
        {formError && <p className="text-sm text-red-600">{formError}</p>}
        <Button type="submit" fullWidth size="lg" disabled={pending}>
          {pending ? "Вход…" : "Войти"}
        </Button>
      </form>

      <div className="mt-4 flex flex-col gap-2 text-sm">
        <Link href="/forgot-password" className="text-primary hover:underline">
          Забыли пароль?
        </Link>
        <p className="text-text-secondary">
          Нет аккаунта?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </main>
  );
}
