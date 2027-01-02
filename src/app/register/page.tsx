"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import { ConsentCheckbox } from "@/shared/ui/ConsentCheckbox";
import { useAuth } from "@/features/auth/model/auth-context";
import { PASSWORD_HINT, validatePassword } from "@/shared/lib/password";
import {
  PHONE_INPUT_MAX_LENGTH,
  applyPhoneInput,
  firstError,
  validateEmail,
  validatePhone,
  validateRegisterName,
} from "@/shared/lib/field-validation";

type RegisterErrors = {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirm?: string;
  consent?: string;
};

export default function RegisterPage() {
  const { register, user, loading } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "admin" || user.role === "manager" ? "/admin" : "/cabinet");
    }
  }, [user, loading, router]);

  const clearError = (key: keyof RegisterErrors) => {
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateField = (key: keyof RegisterErrors) => {
    const next: RegisterErrors = { ...errors };
    if (key === "name") next.name = validateRegisterName(name) ?? undefined;
    if (key === "email") next.email = validateEmail(email) ?? undefined;
    if (key === "phone") next.phone = validatePhone(phone, false) ?? undefined;
    if (key === "password") next.password = validatePassword(password) ?? undefined;
    if (key === "confirm") {
      next.confirm = !confirm.trim()
        ? "Повторите пароль"
        : password !== confirm
          ? "Пароли не совпадают"
          : undefined;
    }
    setErrors(next);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const next: RegisterErrors = {
      name: validateRegisterName(name) ?? undefined,
      email: validateEmail(email) ?? undefined,
      phone: validatePhone(phone, false) ?? undefined,
      password: validatePassword(password) ?? undefined,
      confirm: !confirm.trim()
        ? "Повторите пароль"
        : password !== confirm
          ? "Пароли не совпадают"
          : undefined,
      consent: consent ? undefined : "Отметьте согласие на обработку персональных данных",
    };
    setErrors(next);
    if (firstError(next)) return;

    setPending(true);
    const res = await register({
      name: name.trim().replace(/\s+/g, " "),
      email: email.trim(),
      phone,
      password,
      personalDataConsent: true,
    });
    setPending(false);
    if (!res.ok) {
      const message = res.error ?? "Ошибка регистрации";
      if (message === "Email уже зарегистрирован" || message === "Некорректный email" || message === "Email слишком длинный") {
        setErrors({ email: message });
        return;
      }
      if (message.includes("Имя") || message.includes("имя")) {
        setErrors({ name: message });
        return;
      }
      if (message.includes("телефон") || message.includes("Телефон")) {
        setErrors({ phone: message });
        return;
      }
      if (message.includes("Пароль")) {
        setErrors({ password: message });
        return;
      }
      setFormError(message);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Вход", href: "/login" }, { label: "Регистрация" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Регистрация</h1>

      <form onSubmit={onSubmit} noValidate className="bg-white rounded-[16px] border border-border p-5 sm:p-6 space-y-4">
        <div>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
            onBlur={() => validateField("name")}
            placeholder="Имя"
            autoComplete="name"
            maxLength={80}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            className={fieldClass(errors.name, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="register-name-error" message={errors.name} />
        </div>
        <div>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError("email");
            }}
            onBlur={() => validateField("email")}
            placeholder="Email"
            autoComplete="email"
            maxLength={120}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={fieldClass(errors.email, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="register-email-error" message={errors.email} />
        </div>
        <div>
          <input
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(applyPhoneInput(phone, e.target.value));
              clearError("phone");
            }}
            onBlur={() => validateField("phone")}
            placeholder="Телефон, необязательно"
            autoComplete="tel"
            inputMode="tel"
            maxLength={PHONE_INPUT_MAX_LENGTH}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "register-phone-error" : undefined}
            className={fieldClass(errors.phone, "w-full h-12 px-4 rounded-[12px] bg-cream")}
          />
          <FieldError id="register-phone-error" message={errors.phone} />
        </div>
        <div>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearError("password");
            }}
            onBlur={() => validateField("password")}
            placeholder="Пароль"
            autoComplete="new-password"
            maxLength={72}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "register-password-error" : "register-password-hint"}
            className={fieldClass(errors.password, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="register-password-error" message={errors.password} />
        </div>
        <div>
          <input
            type="password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              clearError("confirm");
            }}
            onBlur={() => validateField("confirm")}
            placeholder="Повторите пароль"
            autoComplete="new-password"
            maxLength={72}
            aria-invalid={Boolean(errors.confirm)}
            aria-describedby={errors.confirm ? "register-confirm-error" : undefined}
            className={fieldClass(errors.confirm, "w-full h-12 px-4 rounded-[12px] bg-cream")}
            required
          />
          <FieldError id="register-confirm-error" message={errors.confirm} />
        </div>
        <p id="register-password-hint" className="text-xs text-text-secondary">{PASSWORD_HINT}</p>
        <ConsentCheckbox
          id="register-consent"
          checked={consent}
          onChange={(value) => {
            setConsent(value);
            clearError("consent");
          }}
          error={errors.consent}
        />
        {formError && <p className="text-sm text-red-600">{formError}</p>}
        <Button type="submit" fullWidth size="lg" disabled={pending}>
          {pending ? "Регистрация…" : "Создать аккаунт"}
        </Button>
      </form>

      <p className="mt-4 text-sm text-text-secondary">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Войти
        </Link>
      </p>
    </main>
  );
}
