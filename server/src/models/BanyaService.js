const mongoose = require("mongoose");

const banyaServiceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    duration: { type: String, default: "" },
    /** Базовая цена без скидки */
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: 0 },
    promo: { type: String, default: "" },
    /** Скидка на услугу, 0 — скидки нет */
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    /** Если задана, скидка считается только от стоимости работы мастера */
    masterPrice: { type: Number, min: 0, default: 0 },
    description: { type: String, default: "" },
    includes: [{ type: String }],
    images: [{ type: String }],
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BanyaService", banyaServiceSchema);
