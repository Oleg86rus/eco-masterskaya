import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { CONTACTS, SITE_NAME, LEGAL } from "@/shared/lib/constants";

function VkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14c5.6 0 6.93-1.33 6.93-6.93V8.93C22 3.33 20.67 2 15.07 2zm3.18 14.27h-1.46c-.55 0-.72-.44-1.71-1.42-.86-.84-1.24-.96-1.45-.96-.3 0-.38.09-.38.5v1.3c0 .36-.12.58-1.1.58-1.63 0-3.44-.99-4.71-2.83-1.91-2.82-2.43-4.94-2.43-5.37 0-.21.09-.41.5-.41h1.46c.37 0 .51.17.66.58.74 2.14 1.98 4.01 2.49 4.01.19 0 .28-.09.28-.57v-2.21c-.06-.98-.58-1.07-.58-1.42 0-.17.14-.34.37-.34h2.3c.31 0 .42.17.42.53v2.98c0 .31.14.42.23.42.19 0 .35-.11.7-.46 1.07-1.2 1.84-3.06 1.84-3.06.1-.21.27-.41.64-.41h1.46c.44 0 .53.23.44.53-.19.88-2.02 3.47-2.02 3.47-.16.26-.22.38 0 .67.16.22.7.69 1.06 1.11.66.76 1.16 1.4 1.3 1.84.14.44-.08.66-.5.66z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.69 21.31.27 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8zm6.41-11.85a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23.5 6.19a3.02 3.02 0 00-2.12-2.14C19.54 3.5 12 3.5 12 3.5s-7.54 0-9.38.55A3.02 3.02 0 00.5 6.19 31.6 31.6 0 000 12a31.6 31.6 0 00.5 5.81 3.02 3.02 0 002.12 2.14c1.84.55 9.38.55 9.38.55s7.54 0 9.38-.55a3.02 3.02 0 002.12-2.14A31.6 31.6 0 0024 12a31.6 31.6 0 00-.5-5.81zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M11.94 2C6.42 2 2 6.42 2 11.94c0 5.52 4.42 9.94 9.94 9.94 5.52 0 9.94-4.42 9.94-9.94C21.88 6.42 17.46 2 11.94 2zm4.6 6.82l-1.54 7.26c-.12.52-.42.65-.85.4l-2.35-1.73-1.13 1.09c-.13.13-.23.23-.47.23l.17-2.4 4.36-3.94c.19-.17-.04-.26-.29-.1l-5.39 3.39-2.32-.73c-.5-.16-.51-.5.11-.74l9.07-3.5c.42-.15.79.1.65.68z" />
    </svg>
  );
}

const socials = [
  { name: "ВКонтакте", href: CONTACTS.socials.vk, icon: <VkIcon /> },
  { name: "Instagram", href: CONTACTS.socials.instagram, icon: <InstagramIcon /> },
  { name: "Telegram", href: CONTACTS.socials.telegram || "https://t.me/eco_masterskaya", icon: <TelegramIcon /> },
  { name: "MAX", href: CONTACTS.socials.max || "https://max.ru/channel_ecomasterskaya", icon: <span className="text-xs font-bold">M</span> },
  { name: "YouTube", href: CONTACTS.socials.youtube || "#", icon: <YouTubeIcon /> },
];

/** Год в подвале нельзя запекать в статическую сборку: иначе он устареет 1 января. */
async function CurrentYear() {
  await connection();
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="bg-primary text-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-2 md:grid-cols-3">
        <div className="min-w-0">
          <div className="flex items-center gap-3 mb-3">
            <Image
              src="/logo.png"
              alt={SITE_NAME}
              width={48}
              height={48}
              className="w-12 h-12 rounded-full object-cover shrink-0 bg-white/10"
            />
            <div className="font-semibold text-lg break-words">{SITE_NAME}</div>
          </div>
          <p className="text-white/80 text-sm leading-relaxed break-words">
            Сыродавленное масло, натуральное мыло ручной работы и услуги парения в бане.
          </p>
        </div>

        <div>
          <div className="font-medium mb-3">Разделы</div>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link href="/products" className="hover:text-white">Продукция</Link></li>
            <li><Link href="/banya" className="hover:text-white">Парение</Link></li>
            <li><Link href="/about" className="hover:text-white">О мастерской</Link></li>
            <li><Link href="/contacts" className="hover:text-white">Контакты</Link></li>
            <li><Link href="/cabinet" className="hover:text-white">Личный кабинет</Link></li>
          </ul>
        </div>

        <div>
          <div className="font-medium mb-3">Связаться</div>
          <ul className="space-y-2 text-sm text-white/80 mb-4">
            <li>
              <a href={`tel:${CONTACTS.phoneRaw}`} className="hover:text-white break-all">
                {CONTACTS.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${LEGAL.email}`} className="hover:text-white break-all">
                {LEGAL.email}
              </a>
            </li>
            <li className="break-words">{CONTACTS.address}</li>
          </ul>

          <div className="flex flex-wrap gap-3">
            {socials.map((s) =>
              s.href && s.href !== "#" ? (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-white/90 hover:text-white transition-colors"
                  title={s.name}
                >
                  <span className="shrink-0">{s.icon}</span>
                  <span className="hidden sm:inline text-sm">{s.name}</span>
                </a>
              ) : null
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/20 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-start md:justify-between gap-4 text-sm text-white/70">
          <div className="space-y-1 break-words">
            <div>
              ©{" "}
              <Suspense fallback={2026}>
                <CurrentYear />
              </Suspense>{" "}
              {SITE_NAME}
            </div>
            <div>{LEGAL.fullName}</div>
            <div>ИНН {LEGAL.inn}</div>
            <div>ОГРНИП {LEGAL.ogrnip}</div>
            <div>{LEGAL.address}</div>
            <div>
              <a href={`tel:${LEGAL.phoneRaw}`} className="hover:text-white">
                {LEGAL.phone}
              </a>
            </div>
            <div>
              <a href={`mailto:${LEGAL.email}`} className="hover:text-white break-all">
                {LEGAL.email}
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <Link href="/legal/privacy" className="hover:text-white">
              Политика конфиденциальности
            </Link>
            <Link href="/legal/consent" className="hover:text-white">
              Согласие на обработку ПДн
            </Link>
            <Link href="/legal/offer" className="hover:text-white">
              Публичная оферта
            </Link>
            <Link href="/legal/declarations" className="hover:text-white">
              Декларации соответствия
            </Link>
            <Link href="/legal/renouncement" className="hover:text-white">
              Важная информация
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
