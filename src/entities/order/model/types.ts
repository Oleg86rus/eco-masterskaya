export type CartItemType = "product" | "service";

export interface CartItem {
  id: string;
  type: CartItemType;
  refId: string; // MongoDB _id of product or service
  slug: string;
  name: string;
  price: number;
  quantity: number;
  variantLabel?: string;
  variantId?: string;
  categoryId?: string;
  href: string;
}

export type OrderStatus = "new" | "confirmed" | "processing" | "ready" | "done" | "cancelled";

export interface Order {
  id: string;
  userId?: string;
  userName: string;
  userPhone: string;
  userEmail?: string;
  items: CartItem[];
  total: number;
  comment?: string;
  status: OrderStatus;
  createdAt: string;
}
