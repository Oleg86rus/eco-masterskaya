const mongoose = require("mongoose");

const DEFAULT_VOLUMES = [10, 30, 50, 100, 200, 250, 330, 500];

const tareSchema = new mongoose.Schema(
  {
    volume: { type: Number, required: true },
    cost: { type: Number, default: 0 },
  },
  { _id: false }
);

const costSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    logisticsPerKg: { type: Number, default: 45 },
    packaging: { type: Number, default: 25 },
    electricity: { type: Number, default: 9.06 },
    tax: { type: Number, default: 6 },
    bankCommission: { type: Number, default: 2.5 },
    promo: { type: Number, default: 15 },
    volumes: { type: [Number], default: DEFAULT_VOLUMES },
    tare: { type: [tareSchema], default: () => DEFAULT_VOLUMES.map((volume) => ({ volume, cost: 0 })) },
  },
  { timestamps: true }
);

costSettingsSchema.statics.DEFAULT_VOLUMES = DEFAULT_VOLUMES;

module.exports = mongoose.model("CostSettings", costSettingsSchema);
