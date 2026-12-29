"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_NAME } from "@/lib/constants";

/**
 * Шапка сайта.
 * На мобильных — логотип + бургер-меню.
 * На десктопе — полноценная навигация.
 */
export function Header() {
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/products", label: "Продукция" },
    { href: "/banya", label: "Парение" },
    { href: "/about", label: "О нас" },
    { href: "/contacts", label: "Контакты" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-cream)]/95 backdrop-blur border-b border-[var(--color-border)]">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-semibold text-lg text-[var(--color-primary)]">
          {SITE_NAME}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/cart"
            className="text-sm font-medium bg-[var(--color-primary)] text-white px-4 py-2 rounded-[10px] hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            Корзина
          </Link>
        </nav>

        {/* Mobile burger */}
        <button
          className="md:hidden p-2"
          onClick={() => setOpen(!open)}
          aria-label="Меню"
        >
          <div className="w-6 h-0.5 bg-[var(--color-text)] mb-1.5" />
          <div className="w-6 h-0.5 bg-[var(--color-text)] mb-1.5" />
          <div className="w-6 h-0.5 bg-[var(--color-text)]" />
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-cream)] px-4 py-4 flex flex-col gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-2 text-base font-medium"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="py-2 text-base font-medium text-[var(--color-primary)]"
          >
            Корзина
          </Link>
        </nav>
      )}
    </header>
  );
}
