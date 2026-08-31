import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    account: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true },
    date: { type: Date, default: Date.now },
    description: { type: String, required: true },
    referenceNumber: { type: String, required: true },
    type: { type: String, enum: ["credit", "debit"], required: true },
    category: {
      type: String,
      enum: ["Groceries", "Utilities", "Rent", "Investments", "Salary", "Transfer", "Misc"],
      default: "Misc",
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
