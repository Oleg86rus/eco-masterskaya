const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    productSlug: { type: String, default: "" },
    costPerKg: { type: Number, default: 0 },
    logisticsPerKg: { type: Number, default: 0 },
    extraPerKg: { type: Number, default: 10 },
    yield: { type: Number, default: 0.2 },
    markup: { type: Number, default: 3 },
    stockKg: { type: Number, default: 0 },
    packaging: { type: Number, default: 25 },
    electricity: { type: Number, default: 9.06 },
    pressTime: { type: Number, default: 2 },
    tax: { type: Number, default: 6 },
    bankCommission: { type: Number, default: 2.5 },
    promo: { type: Number, default: 15 },
    discount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Material", materialSchema);
