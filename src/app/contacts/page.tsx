"use client";

import { useState } from "react";
import { CONTACTS } from "@/shared/lib/constants";
import { Breadcrumbs } from "@/widgets/breadcrumbs/ui/Breadcrumbs";
import { Button } from "@/shared/ui/Button";
import { submitContactForm } from "@/shared/api/contact";
import { ApiError } from "@/shared/api/client";
import { FieldError, fieldClass } from "@/shared/ui/FormField";
import {
  DEFAULT_CONTACT_MESSAGE,
  PHONE_INPUT_MAX_LENGTH,
  applyPhoneInput,
  firstError,
  validateContactName,
  validatePhone,
} from "@/shared/lib/field-validation";
import { ConsentCheckbox } from "@/shared/ui/ConsentCheckbox";

export default function ContactsPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [info, setInfo] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("idle");
    setInfo("");
    const next = {
      name: validateContactName(name) ?? undefined,
      phone: validatePhone(phone) ?? undefined,
      consent: consent ? undefined : "Отметьте согласие на обработку персональных данных",
    };
    setFieldErrors(next);
    if (firstError(next)) return;
    setPending(true);
    try {
      const res = await submitContactForm({
        name: name.trim(),
        phone,
        message: message.trim() || DEFAULT_CONTACT_MESSAGE,
        personalDataConsent: true,
      });
      setStatus("ok");
      setInfo(res.message || "Заявка отправлена");
      setName("");
      setPhone("");
      setMessage("");
      setConsent(false);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Не удалось отправить. Проверьте API.";
      if (message === "Укажите имя и телефон") {
        setFieldErrors({
          name: name.trim() ? undefined : "Укажите имя",
          phone: phone.trim() ? undefined : "Укажите телефон",
        });
      } else if (message === "Имя должно содержать не менее 3 букв") {
        setFieldErrors({ name: message });
      } else if (message.includes("телефон") || message.includes("Телефон")) {
        setFieldErrors({ phone: message });
      } else {
        setStatus("err");
        setInfo(message);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: "Контакты" }]} />
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2 break-words">Контакты</h1>
      <p className="text-text-secondary mb-8 break-words">
        Мы всегда на связи. Выберите удобный способ.
      </p>

      <div className="space-y-4 sm:space-y-6">
        <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6 min-w-0">
          <div className="text-sm text-text-secondary mb-1">Телефон</div>
          <a href={`tel:${CONTACTS.phoneRaw}`} className="text-lg sm:text-xl font-semibold text-primary hover:underline break-all">
            {CONTACTS.phone}
          </a>
        </div>

        <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6 min-w-0">
          <div className="text-sm text-text-secondary mb-1">Email</div>
          <a href={`mailto:${CONTACTS.email || "o.pototskiy@yandex.ru"}`} className="text-lg sm:text-xl font-semibold text-primary hover:underline break-all">
            {CONTACTS.email || "o.pototskiy@yandex.ru"}
          </a>
        </div>

        <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6 min-w-0">
          <div className="text-sm text-text-secondary mb-1">Адрес</div>
          <div className="text-base sm:text-lg break-words mb-2">{CONTACTS.address}</div>
          <a
            href={CONTACTS.yandexMapsLink || "https://yandex.ru/maps/?text=Сургут, ул. Игоря Киртбая, 29"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            Открыть в Яндекс.Картах →
          </a>
          {" · "}
          <a
            href={CONTACTS.twoGisLink || "https://go.2gis.com/P4p5n"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            2ГИС →
          </a>
        </div>

        <div className="bg-white rounded-[16px] border border-border overflow-hidden min-w-0">
          <div className="px-5 sm:px-6 pt-5 pb-3">
            <div className="text-sm text-text-secondary">Как нас найти</div>
            <h2 className="font-semibold text-lg">На карте</h2>
          </div>
          <div className="relative w-full aspect-[16/10] sm:aspect-[2/1] bg-cream">
            <iframe
              title="Эко-мастерская на Яндекс.Картах"
              src={
                CONTACTS.yandexMapsEmbed ||
                "https://yandex.ru/map-widget/v1/?ll=73.3459%2C61.2702&z=16&pt=73.3459,61.2702,pm2rdm&l=map&lang=ru_RU"
              }
              className="absolute inset-0 w-full h-full border-0"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>

        <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6">
          <div className="text-sm text-text-secondary mb-4">Мессенджеры и соцсети</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a href={`https://wa.me/${CONTACTS.phoneRaw.replace("+", "")}`} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" fullWidth>WhatsApp</Button>
            </a>
            <a href={CONTACTS.socials.telegram || `https://t.me/+${CONTACTS.phoneRaw.replace("+", "")}`} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" fullWidth>Telegram-канал</Button>
            </a>
            <a href={CONTACTS.socials.vk} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" fullWidth>ВКонтакте</Button>
            </a>
            <a href={CONTACTS.socials.max || "https://max.ru/channel_ecomasterskaya"} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" fullWidth>MAX</Button>
            </a>
          </div>
          <p className="text-xs text-text-secondary mt-3 break-words">
            Канал: t.me/eco_masterskaya · Группа ВК: vk.ru/eco_product_surgut
          </p>
        </div>

        <div className="bg-white rounded-[16px] border border-border p-5 sm:p-6">
          <h2 className="font-semibold text-lg mb-4">Написать нам</h2>
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Ваше имя *"
                autoComplete="name"
                maxLength={80}
                required
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
                className={fieldClass(fieldErrors.name, "w-full h-12 px-4 rounded-[12px] bg-cream min-w-0")}
              />
              <FieldError id="contact-name-error" message={fieldErrors.name} />
            </div>
            <div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone((prev) => applyPhoneInput(prev, e.target.value));
                  setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="Телефон +7 (900) 000-00-00 *"
                inputMode="tel"
                autoComplete="tel"
                maxLength={PHONE_INPUT_MAX_LENGTH}
                required
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? "contact-phone-error" : undefined}
                className={fieldClass(fieldErrors.phone, "w-full h-12 px-4 rounded-[12px] bg-cream min-w-0")}
              />
              <FieldError id="contact-phone-error" message={fieldErrors.phone} />
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={DEFAULT_CONTACT_MESSAGE}
              rows={4}
              className="w-full px-4 py-3 rounded-[12px] border border-border bg-cream focus:outline-none focus:border-primary resize-none min-w-0"
            />
            <ConsentCheckbox
              id="contact-consent"
              checked={consent}
              onChange={(value) => {
                setConsent(value);
                setFieldErrors((prev) => ({ ...prev, consent: undefined }));
              }}
              error={fieldErrors.consent}
            />
            {status === "ok" && <p className="text-sm text-primary">{info}</p>}
            {status === "err" && <p className="text-sm text-red-600">{info}</p>}
            <Button type="submit" fullWidth size="lg" disabled={pending}>
              {pending ? "Отправка…" : "Отправить заявку"}
            </Button>
          </form>
          <p className="text-xs text-text-secondary mt-3">
            Заявка сохраняется на сервере и, если уведомления настроены, уходит в Telegram и MAX.
          </p>
        </div>
      </div>
    </main>
  );
}
