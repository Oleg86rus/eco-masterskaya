const mongoose = require("mongoose");

const contactRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, default: "" },
    message: { type: String, default: "" },
    personalDataConsent: { type: Boolean, required: true },
    personalDataConsentAt: { type: Date, required: true },
    personalDataConsentVersion: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ContactRequest", contactRequestSchema);
