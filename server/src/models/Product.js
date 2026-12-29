const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    volume: { type: Number }, // мл
    weight: { type: Number }, // г
    unit: { type: String, enum: ["ml", "g", "pcs"], default: "ml" },
    price: { type: Number, required: true, min: 0 },
    sku: { type: String, default: "" },
    stock: { type: Number, default: 0 },
    inStock: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    composition: { type: String, default: "" },
    usage: { type: String, default: "" },
    images: [{ type: String }],
    /** Если нет вариантов (мыло, баттер) — фиксированная цена */
    fixedPrice: { type: Number, min: 0 },
    variants: [variantSchema],
    /** Скидка на весь товар, 0 — скидки нет. Базовые цены вариантов не меняются. */
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    isActive: { type: Boolean, default: true },
    /** false — товар виден, но сырья нет: на сайте карточка с пометкой «временно отсутствует сырье» */
    inStock: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ name: "text", shortDescription: "text" });

module.exports = mongoose.model("Product", productSchema);
