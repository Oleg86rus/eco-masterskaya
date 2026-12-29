import { Order, OrderStatus } from "./types";

const STORAGE_KEY = "eco_orders_v1";

export function loadOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: Order[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export function createOrder(
  payload: Omit<Order, "id" | "createdAt" | "status"> & { status?: OrderStatus }
): Order {
  const order: Order = {
    ...payload,
    id: `ord-${Date.now()}`,
    status: payload.status ?? "new",
    createdAt: new Date().toISOString(),
  };
  const all = loadOrders();
  all.unshift(order);
  saveOrders(all);
  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  const all = loadOrders();
  const next = all.map((o) => (o.id === id ? { ...o, status } : o));
  saveOrders(next);
  return next;
}
