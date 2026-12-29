"use client";

import { ReactNode } from "react";
import { CartProvider } from "@/features/cart/model/cart-context";
import { FavoritesProvider } from "@/features/favorites/model/favorites-context";
import { AuthProvider } from "@/features/auth/model/auth-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>{children}</FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}
