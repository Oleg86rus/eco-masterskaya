"use client";

import { useFavorites, FavoriteItem } from "../model/favorites-context";
import { cn } from "@/shared/lib/utils";

export function FavoriteButton({
  item,
  className,
}: {
  item: FavoriteItem;
  className?: string;
}) {
  const { isFavorite, toggle } = useFavorites();
  const on = isFavorite(item.id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      className={cn(
        "inline-flex items-center justify-center w-11 h-11 rounded-full border border-border bg-white/90 text-lg shadow-sm hover:bg-white transition-colors",
        on ? "text-red-500" : "text-text-secondary",
        className
      )}
      aria-label={on ? "Убрать из избранного" : "В избранное"}
      title={on ? "В избранном" : "В избранное"}
    >
      {on ? "♥" : "♡"}
    </button>
  );
}
