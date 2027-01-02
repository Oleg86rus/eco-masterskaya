const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    role: { type: String, enum: ["customer", "admin", "manager"], default: "customer" },
    isActive: { type: Boolean, default: true },
    passwordChangedAt: { type: Date },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    personalDataConsent: { type: Boolean, default: false },
    personalDataConsentAt: { type: Date },
    personalDataConsentVersion: { type: String, default: "" },
    passwordResetConsentAt: { type: Date },
    passwordResetConsentVersion: { type: String, default: "" },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date();
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toPublic = function () {
  return {
    id: this._id.toString(),
    email: this.email,
    name: this.name,
    phone: this.phone,
    role: this.role,
  };
};

module.exports = mongoose.model("User", userSchema);
