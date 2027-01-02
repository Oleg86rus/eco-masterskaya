import { api } from "./client";

export type OrderItemStatus =
  | "new"
  | "confirmed"
  | "processing"
  | "ready"
  | "done"
  | "cancelled";

export type ApiOrderItem = {
  _id: string;
  type: "product" | "service";
  product?: string;
  service?: string;
  variantId?: string;
  name: string;
  variantLabel?: string;
  price: number;
  quantity: number;
  status: OrderItemStatus;
  statusNote?: string;
};

export type ApiOrder = {
  _id: string;
  orderNumber: string;
  user?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: ApiOrderItem[];
  subtotal?: number;
  discountPercent?: number;
  discountAmount?: number;
  total: number;
  comment?: string;
  status: OrderItemStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrderPayload = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  comment?: string;
  source?: string;
  personalDataConsent?: boolean;
  items: Array<{
    type: "product" | "service";
    product?: string;
    service?: string;
    variantId?: string;
    name: string;
    variantLabel?: string;
    price: number;
    quantity: number;
  }>;
};

export function createOrder(payload: CreateOrderPayload, token?: string | null) {
  return api<ApiOrder>("/orders", { method: "POST", body: payload, token });
}

export function fetchOrders(token: string) {
  return api<ApiOrder[]>("/orders", { token });
}

export function fetchOrder(id: string, token: string) {
  return api<ApiOrder>(`/orders/${id}`, { token });
}

export function updateOrderItems(
  id: string,
  payload: {
    items: CreateOrderPayload["items"];
    customerName?: string;
    customerPhone?: string;
    source?: string;
  },
  token: string
) {
  return api<ApiOrder>(`/orders/${id}/items`, { method: "PATCH", body: payload, token });
}

export function updateOrderStatus(
  id: string,
  payload: { status: OrderItemStatus; adminNote?: string; syncItems?: boolean },
  token: string
) {
  return api<ApiOrder>(`/orders/${id}/status`, {
    method: "PATCH",
    body: payload,
    token,
  });
}

export function updateOrderItemStatus(
  orderId: string,
  itemId: string,
  payload: { status: OrderItemStatus; statusNote?: string },
  token: string
) {
  return api<ApiOrder>(`/orders/${orderId}/items/${itemId}/status`, {
    method: "PATCH",
    body: payload,
    token,
  });
}
