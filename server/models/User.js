import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    mobileNumber: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    pinHash: { type: String, required: true }, // 4-digit SecurePIN for transfers
    otpCode: { type: String },
    otpExpires: { type: Date },
    biometricsEnabled: { type: Boolean, default: true },
    twoFAEnabled: { type: Boolean, default: true },
    theme: { type: String, enum: ["light", "dark"], default: "light" },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
