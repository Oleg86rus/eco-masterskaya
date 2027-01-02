"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

const KEY = "eco-cookie-ok";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(KEY) ? "1" : "0";
  } catch {
    return "0";
  }
}

function getServerSnapshot() {
  return "1";
}

export function CookieBanner() {
  const accepted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (accepted === "1") return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[90] p-4 pointer-events-none">
      <div className="max-w-3xl mx-auto bg-white border border-border shadow-lg rounded-[16px] p-4 sm:p-5 pointer-events-auto flex flex-col sm:flex-row gap-3 sm:items-center">
        <p className="text-sm text-text-secondary flex-1 break-words">
          Сайт хранит в браузере корзину, избранное и вход. Это нужно для работы
          сайта и не заменяет согласие на формах. Подробнее — в{" "}
          <Link href="/legal/privacy" className="text-primary hover:underline">
            политике конфиденциальности
          </Link>
          .
        </p>
        <button
          type="button"
          className="h-10 px-5 rounded-[12px] bg-primary text-white text-sm font-medium shrink-0"
          onClick={() => {
            try {
              localStorage.setItem(KEY, "1");
            } catch {
              /* ignore */
            }
            emit();
          }}
        >
          Понятно
        </button>
      </div>
    </div>
  );
}
