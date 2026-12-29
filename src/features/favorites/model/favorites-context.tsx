"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

export type FavoriteItem = {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  image?: string;
  price?: number;
};

type Ctx = {
  items: FavoriteItem[];
  count: number;
  isFavorite: (id: string) => boolean;
  toggle: (item: FavoriteItem) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const FavoritesContext = createContext<Ctx | null>(null);
const KEY = "eco-favorites-v1";
const EMPTY_FAVORITES: FavoriteItem[] = [];

let favoriteItems: FavoriteItem[] = EMPTY_FAVORITES;
let favoritesHydrated = false;
const favoriteListeners = new Set<() => void>();

function emitFavorites() {
  favoriteListeners.forEach((listener) => listener());
}

function readFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FavoriteItem[]) : [];
  } catch {
    return [];
  }
}

function subscribeFavorites(listener: () => void) {
  favoriteListeners.add(listener);
  return () => {
    favoriteListeners.delete(listener);
  };
}

function getFavoritesSnapshot() {
  if (!favoritesHydrated) {
    favoriteItems = readFavorites();
    favoritesHydrated = true;
  }
  return favoriteItems;
}

function getServerFavoritesSnapshot() {
  return EMPTY_FAVORITES;
}

function writeFavorites(next: FavoriteItem[]) {
  favoriteItems = next;
  favoritesHydrated = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore quota / private mode */
  }
  emitFavorites();
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot
  );

  const isFavorite = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  const toggle = useCallback((item: FavoriteItem) => {
    const prev = getFavoritesSnapshot();
    writeFavorites(
      prev.some((i) => i.id === item.id)
        ? prev.filter((i) => i.id !== item.id)
        : [...prev, item]
    );
  }, []);

  const remove = useCallback((id: string) => {
    writeFavorites(getFavoritesSnapshot().filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => writeFavorites([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isFavorite,
      toggle,
      remove,
      clear,
    }),
    [items, isFavorite, toggle, remove, clear]
  );

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites outside provider");
  return ctx;
}
