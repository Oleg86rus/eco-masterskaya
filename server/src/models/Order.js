const mongoose = require("mongoose");

/** Статусы отдельной позиции в заказе */
const ITEM_STATUSES = ["new", "confirmed", "processing", "ready", "done", "cancelled"];

/** Общий статус заказа */
const ORDER_STATUSES = ["new", "confirmed", "processing", "ready", "done", "cancelled"];

const orderItemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["product", "service"], required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "BanyaService" },
    variantId: { type: mongoose.Schema.Types.ObjectId },
    name: { type: String, required: true },
    variantLabel: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    status: { type: String, enum: ITEM_STATUSES, default: "new" },
    statusNote: { type: String, default: "" },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, default: "" },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    source: { type: String, default: "Сайт" },
    due: { type: String, default: "" },
    delivery: { type: String, default: "Самовывоз" },
    tracking: { type: String, default: "" },
    crmStatus: { type: String, default: "Новое обращение" },
    items: {
      type: [orderItemSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, "Заказ должен содержать хотя бы одну позицию"],
    },
    subtotal: { type: Number, min: 0, default: 0 },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    discountAmount: { type: Number, min: 0, default: 0 },
    total: { type: Number, min: 0, default: 0 },
    comment: { type: String, default: "" },
    personalDataConsent: { type: Boolean, default: false },
    personalDataConsentAt: { type: Date },
    personalDataConsentVersion: { type: String, default: "" },
    consentSource: { type: String, enum: ["site", "staff"], default: "site" },
    status: { type: String, enum: ORDER_STATUSES, default: "new" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

// Важно: total нужно считать ДО валидации (pre save идёт уже после validate)
orderSchema.pre("validate", function (next) {
  if (!this.orderNumber) {
    const ts = Date.now().toString(36).toUpperCase();
    this.orderNumber = `ECO-${ts}`;
  }
  const items = this.items || [];
  const subtotal = items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1), 0);
  const discountPercent = Math.min(100, Math.max(0, Number(this.discountPercent) || 0));
  this.discountPercent = discountPercent;
  this.subtotal = subtotal;
  this.discountAmount = Math.round(subtotal * (discountPercent / 100));
  this.total = Math.max(0, subtotal - this.discountAmount);
  next();
});

orderSchema.statics.ITEM_STATUSES = ITEM_STATUSES;
orderSchema.statics.ORDER_STATUSES = ORDER_STATUSES;

module.exports = mongoose.model("Order", orderSchema);
