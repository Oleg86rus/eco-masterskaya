"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { useCart } from "@/features/cart/model/cart-context";
import { CartItemType } from "@/entities/order/model/types";

interface Props {
  type: CartItemType;
  refId: string;
  slug: string;
  name: string;
  price: number;
  href: string;
  variantLabel?: string;
  variantId?: string;
  categoryId?: string;
  fullWidth?: boolean;
}

export function AddToCartButton({
  type,
  refId,
  slug,
  name,
  price,
  href,
  variantLabel,
  variantId,
  categoryId,
  fullWidth = true,
}: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    if (price <= 0) {
      alert("Цена уточняется. Оставьте заявку через контакты.");
      return;
    }
    addItem({ type, refId, slug, name, price, href, variantLabel, variantId, categoryId });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Button fullWidth={fullWidth} size="lg" onClick={handleClick}>
      {added ? "Добавлено ✓" : "В корзину"}
    </Button>
  );
}
