function toPlain(order) {
  if (!order) return order;
  return typeof order.toObject === "function" ? order.toObject() : { ...order };
}

function sanitizeOrder(order, user) {
  const obj = toPlain(order);
  const staff = user && (user.role === "admin" || user.role === "manager");
  if (staff) return obj;
  delete obj.adminNote;
  delete obj.crmStatus;
  delete obj.customer;
  if (Array.isArray(obj.items)) {
    obj.items = obj.items.map((item) => {
      const next = { ...item };
      delete next.statusNote;
      return next;
    });
  }
  return obj;
}

function clip(value, max) {
  return String(value || "").trim().slice(0, max);
}

function parseQuantity(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 99) return null;
  return n;
}

module.exports = { sanitizeOrder, clip, parseQuantity };
