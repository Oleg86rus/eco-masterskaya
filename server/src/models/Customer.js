const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneNorm: { type: String, required: true, index: true },
    city: { type: String, default: "" },
    notes: { type: String, default: "" },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
