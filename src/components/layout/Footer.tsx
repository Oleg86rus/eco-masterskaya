import Link from "next/link";
import { CONTACTS, SITE_NAME } from "@/lib/constants";

/**
 * Подвал сайта.
 * Контакты, навигация, соцсети.
 */
export function Footer() {
  return (
    <footer className="bg-[var(--color-primary)] text-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-3">
        <div>
          <div className="font-semibold text-lg mb-3">{SITE_NAME}</div>
          <p className="text-white/80 text-sm leading-relaxed">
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
          </ul>
        </div>

        <div>
          <div className="font-medium mb-3">Связаться</div>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <a href={`tel:${CONTACTS.phoneRaw}`} className="hover:text-white">
                {CONTACTS.phone}
              </a>
            </li>
            <li>{CONTACTS.address}</li>
            {CONTACTS.socials.vk && (
              <li>
                <a href={CONTACTS.socials.vk} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  ВКонтакте
                </a>
              </li>
            )}
            {CONTACTS.socials.instagram && (
              <li>
                <a href={CONTACTS.socials.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/20 py-4 text-center text-sm text-white/60">
        © {new Date().getFullYear()} {SITE_NAME}. Сургут
      </div>
    </footer>
  );
}
