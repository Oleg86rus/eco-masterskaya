"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  ReactNode,
} from "react";
import { CartItem } from "@/entities/order/model/types";

const STORAGE_KEY = "eco_cart_v1";
const EMPTY_CART: CartItem[] = [];

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (item: Omit<CartItem, "id" | "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

let cartItems: CartItem[] = EMPTY_CART;
let cartHydrated = false;
const cartListeners = new Set<() => void>();

function emitCart() {
  cartListeners.forEach((listener) => listener());
}

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function subscribeCart(listener: () => void) {
  cartListeners.add(listener);
  return () => {
    cartListeners.delete(listener);
  };
}

function getCartSnapshot() {
  if (!cartHydrated) {
    cartItems = readCart();
    cartHydrated = true;
  }
  return cartItems;
}

function getServerCartSnapshot() {
  return EMPTY_CART;
}

function writeCart(next: CartItem[]) {
  cartItems = next;
  cartHydrated = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota / private mode */
  }
  emitCart();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);

  const addItem: CartContextValue["addItem"] = useCallback((payload) => {
    const prev = getCartSnapshot();
    const existing = prev.find(
      (i) =>
        i.refId === payload.refId &&
        i.type === payload.type &&
        i.variantId === payload.variantId &&
        i.variantLabel === payload.variantLabel
    );
    if (existing) {
      writeCart(
        prev.map((i) =>
          i.id === existing.id
            ? { ...i, quantity: Math.min(99, i.quantity + (payload.quantity ?? 1)) }
            : i
        )
      );
      return;
    }
    const id = `${payload.type}-${payload.refId}-${payload.variantLabel ?? "default"}-${Date.now()}`;
    writeCart([...prev, { ...payload, id, quantity: Math.min(99, Math.max(1, payload.quantity ?? 1)) }]);
  }, []);

  const removeItem = useCallback((id: string) => {
    writeCart(getCartSnapshot().filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      writeCart(getCartSnapshot().filter((i) => i.id !== id));
      return;
    }
    const nextQuantity = Math.min(99, Math.max(1, Math.floor(quantity)));
    writeCart(getCartSnapshot().map((i) => (i.id === id ? { ...i, quantity: nextQuantity } : i)));
  }, []);

  const clear = useCallback(() => writeCart([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
    return { items, count, total, addItem, removeItem, updateQuantity, clear };
  }, [items, addItem, removeItem, updateQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
