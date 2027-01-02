"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SITE_NAME, CONTACTS } from "@/shared/lib/constants";
import { cn } from "@/shared/lib/utils";
import { useCart } from "@/features/cart/model/cart-context";
import { useAuth } from "@/features/auth/model/auth-context";
import { useFavorites } from "@/features/favorites/model/favorites-context";

function subscribeMounted() {
  return () => {};
}
function getMountedClient() {
  return true;
}
function getMountedServer() {
  return false;
}

const links = [
  { href: "/products", label: "Продукция" },
  { href: "/banya", label: "Парение" },
  { href: "/about", label: "О нас" },
  { href: "/journal", label: "Журнал" },
  { href: "/contacts", label: "Контакты" },
];

function HeartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20s-7-4.4-7-9.2C5 8.1 6.8 6.5 9 6.5c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.2 0 4 1.6 4 4.3C19 15.6 12 20 12 20z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 5h1.6l1.2 9.2a1.5 1.5 0 001.5 1.3h8.3a1.5 1.5 0 001.5-1.2L20 8H7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="19" r="1.3" fill="currentColor" />
      <circle cx="17" cy="19" r="1.3" fill="currentColor" />
    </svg>
  );
}

const MAX_LINK = CONTACTS.socials.max || "https://max.ru/channel_ecomasterskaya";
const TELEGRAM_LINK = CONTACTS.socials.telegram || "https://t.me/eco_masterskaya";

function WriteMenu({
  compact = false,
  onChoose,
}: {
  compact?: boolean;
  onChoose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = () => {
    setOpen(false);
    onChoose?.();
  };

  return (
    <div ref={rootRef} className={compact ? "" : "relative hidden lg:block"}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={
          compact
            ? "py-2.5 text-left text-[15px] font-medium"
            : "text-sm font-medium text-primary whitespace-nowrap"
        }
      >
        Написать
      </button>
      {open && (
        <div
          role="menu"
          className={
            compact
              ? "mb-1 flex flex-col border-l border-border ml-1"
              : "absolute right-0 top-full z-20 mt-2 min-w-40 rounded-[12px] border border-border bg-white p-1 shadow-lg"
          }
        >
          <a
            role="menuitem"
            href={MAX_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onClick={choose}
            className={
              compact
                ? "py-2 pl-3 text-[15px] font-medium"
                : "block rounded-[8px] px-3 py-2 text-sm font-medium hover:bg-cream"
            }
          >
            MAX
          </a>
          <a
            role="menuitem"
            href={TELEGRAM_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onClick={choose}
            className={
              compact
                ? "py-2 pl-3 text-[15px] font-medium"
                : "block rounded-[8px] px-3 py-2 text-sm font-medium hover:bg-cream"
            }
          >
            Telegram
          </a>
        </div>
      )}
    </div>
  );
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-0.5 rounded-full bg-primary text-white text-[10px] font-bold leading-4 text-center">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function Header() {
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = menuPath === pathname;
  const setOpen = (next: boolean | ((value: boolean) => boolean)) => {
    setMenuPath((current) => {
      const isOpen = current === pathname;
      const value = typeof next === "function" ? next(isOpen) : next;
      return value ? pathname : null;
    });
  };
  const ready = useSyncExternalStore(subscribeMounted, getMountedClient, getMountedServer);
  const { count } = useCart();
  const { count: favCount } = useFavorites();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const cartCount = ready ? count : 0;
  const favoritesCount = ready ? favCount : 0;
  const headerUser = ready && !authLoading ? user : null;
  const headerAdmin = Boolean(headerUser && isAdmin);

  return (
    <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur border-b border-border/70">
      <div className="max-w-6xl mx-auto px-4 h-14 lg:h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 lg:gap-3 min-w-0 lg:shrink-0 font-semibold text-primary"
        >
          <Image
            src="/logo.png"
            alt=""
            width={44}
            height={44}
            className="w-9 h-9 lg:w-11 lg:h-11 rounded-full object-cover shrink-0"
            priority
          />
          <span className="truncate lg:whitespace-nowrap text-[15px] lg:text-lg">{SITE_NAME}</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-3 xl:gap-5">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-text hover:text-primary transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
          <WriteMenu />
          <Link
            href="/favorites"
            className="relative text-sm font-medium hover:text-primary whitespace-nowrap"
          >
            Избранное
            {favoritesCount > 0 && (
              <span className="ml-1 text-primary font-semibold">({favoritesCount})</span>
            )}
          </Link>
          <Link
            href="/cart"
            className="relative text-sm font-medium bg-primary text-white px-4 py-2 rounded-[12px] hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            Корзина
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-white text-primary text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center border border-primary">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>
          {headerUser ? (
            <>
              <Link
                href="/cabinet"
                className="text-sm font-medium hover:text-primary max-w-[8.5rem] truncate inline-block"
                title={headerUser.name}
              >
                {headerUser.name}
              </Link>
              {headerAdmin && (
                <Link href="/admin" className="text-sm font-medium text-primary whitespace-nowrap">
                  Админка
                </Link>
              )}
              <button onClick={logout} className="text-sm text-text-secondary hover:text-primary whitespace-nowrap">
                Выйти
              </button>
            </>
          ) : (
            <Link href="/login" className="text-sm font-medium hover:text-primary">
              Войти
            </Link>
          )}
        </nav>

        <div className="lg:hidden flex items-center shrink-0">
          <Link
            href="/favorites"
            aria-label={favoritesCount > 0 ? `Избранное, ${favoritesCount}` : "Избранное"}
            className="relative inline-flex items-center justify-center min-w-11 min-h-11 text-text"
          >
            <HeartIcon />
            <CountBadge count={favoritesCount} />
          </Link>
          <Link
            href="/cart"
            aria-label={cartCount > 0 ? `Корзина, ${cartCount}` : "Корзина"}
            className="relative inline-flex items-center justify-center min-w-11 min-h-11 text-text"
          >
            <CartIcon />
            <CountBadge count={cartCount} />
          </Link>
          <button
            type="button"
            className="inline-flex items-center justify-center min-w-11 min-h-11 -mr-1 text-text"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Закрыть меню" : "Меню"}
            aria-expanded={open}
          >
            <div className={cn("w-5 h-0.5 bg-text mb-1.5 transition-transform", open && "rotate-45 translate-y-2")} />
            <div className={cn("w-5 h-0.5 bg-text mb-1.5", open && "opacity-0")} />
            <div className={cn("w-5 h-0.5 bg-text transition-transform", open && "-rotate-45 -translate-y-2")} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-border bg-cream px-4 py-2">
          <div className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-2.5 text-[15px] font-medium"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-1 pt-1 border-t border-border flex flex-col">
            <Link
              href="/favorites"
              onClick={() => setOpen(false)}
              className="py-2.5 text-[15px] font-medium"
            >
              Избранное {favoritesCount > 0 ? `(${favoritesCount})` : ""}
            </Link>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="py-2.5 text-[15px] font-medium text-primary"
            >
              Корзина {cartCount > 0 ? `(${cartCount})` : ""}
            </Link>
            <WriteMenu compact onChoose={() => setOpen(false)} />
          </div>
          <div className="mt-1 pt-1 border-t border-border flex flex-col">
            {headerUser ? (
              <>
                <Link href="/cabinet" onClick={() => setOpen(false)} className="py-2.5 text-[15px] font-medium">
                  Кабинет — {headerUser.name}
                </Link>
                {headerAdmin && (
                  <Link href="/admin" onClick={() => setOpen(false)} className="py-2.5 text-[15px] font-medium text-primary">
                    Админка
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="py-2.5 text-left text-[15px] text-text-secondary"
                >
                  Выйти
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="py-2.5 text-[15px] font-medium">
                Войти
              </Link>
            )}
            <Link
              href="/legal/declarations"
              onClick={() => setOpen(false)}
              className="py-2.5 text-[15px] text-text-secondary"
            >
              Документы
            </Link>
            <Link
              href="/legal/renouncement"
              onClick={() => setOpen(false)}
              className="py-2.5 text-[15px] text-text-secondary"
            >
              Важная информация
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
