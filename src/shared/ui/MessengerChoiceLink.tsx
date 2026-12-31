"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  label: string;
  telegramHref: string;
  maxHref: string;
  className?: string;
};

/** Текстовая ссылка: по нажатию открывает выбор MAX или Telegram, как кнопка «Написать» в шапке. */
export function MessengerChoiceLink({
  label,
  telegramHref,
  maxHref,
  className = "text-primary hover:underline",
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);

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

  return (
    <span ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={className}
      >
        {label}
      </button>
      {open && (
        <span
          role="menu"
          className="absolute left-0 top-full z-20 mt-2 min-w-40 rounded-[12px] border border-border bg-white p-1 shadow-lg"
        >
          <a
            role="menuitem"
            href={maxHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="block rounded-[8px] px-3 py-2 text-sm font-medium text-text hover:bg-cream"
          >
            MAX
          </a>
          <a
            role="menuitem"
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="block rounded-[8px] px-3 py-2 text-sm font-medium text-text hover:bg-cream"
          >
            Telegram
          </a>
        </span>
      )}
    </span>
  );
}
