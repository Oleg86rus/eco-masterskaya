"use client";

import { useState } from "react";
import { SafeImg } from "@/shared/ui/ProductImage";
import { cn } from "@/shared/lib/utils";

export function ProductGallery({
  images,
  alt,
  fit,
}: {
  images?: string[];
  alt: string;
  fit?: string;
}) {
  const list = images?.length ? images : [undefined];
  const [idx, setIdx] = useState(0);
  const current = list[Math.min(idx, list.length - 1)];

  return (
    <div className="min-w-0">
      <div className="aspect-square bg-cream rounded-[16px] overflow-hidden relative">
        <SafeImg src={current} alt={`${alt}${list.length > 1 ? ` — фото ${idx + 1}` : ""}`} className="w-full h-full" fit={fit} />
        {list.length > 1 && (
          <>
            <button
              type="button"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 shadow text-lg"
              onClick={() => setIdx((i) => (i - 1 + list.length) % list.length)}
              aria-label="Предыдущее фото"
            >
              ‹
            </button>
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 shadow text-lg"
              onClick={() => setIdx((i) => (i + 1) % list.length)}
              aria-label="Следующее фото"
            >
              ›
            </button>
          </>
        )}
      </div>
      {list.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {list.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              className={cn(
                "w-16 h-16 rounded-[10px] overflow-hidden border-2 shrink-0",
                i === idx ? "border-primary" : "border-transparent"
              )}
            >
              <SafeImg src={src} alt="" className="w-full h-full" fit={fit} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
