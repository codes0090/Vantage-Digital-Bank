import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accountNumber: { type: String, required: true, unique: true },
    accountType: {
      type: String,
      enum: ["Current", "Fixed Deposit", "Mutual Fund"],
      default: "Current",
    },
    balance: { type: Number, default: 0 },
    availableCredit: { type: Number, default: 0 },
    currency: { type: String, default: "Rs." },
  },
  { timestamps: true }
);

export default mongoose.model("Account", accountSchema);
