"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Тонкая полоска прогресса при смене маршрута — сигнал, что переход обрабатывается.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t0 = setTimeout(() => {
      setVisible(true);
      setWidth(12);
    }, 0);
    const t1 = setTimeout(() => setWidth(70), 80);
    const t2 = setTimeout(() => setWidth(100), 280);
    const t3 = setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 450);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[100] h-0.5 pointer-events-none"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={width}
      aria-label="Загрузка страницы"
    >
      <div
        className="h-full bg-primary transition-[width] duration-300 ease-out shadow-[0_0_8px_rgba(27,94,59,0.5)]"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
