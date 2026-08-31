import mongoose from "mongoose";

const recurringPaymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fromAccount: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true },
    recipientName: { type: String, required: true },
    amount: { type: Number, required: true },
    frequency: { type: String, enum: ["Weekly", "Monthly", "Yearly"], default: "Monthly" },
    nextRunDate: { type: Date, required: true },
    status: { type: String, enum: ["Active", "Paused", "Cancelled"], default: "Active" },
    category: { type: String, default: "Bill Payment" },
  },
  { timestamps: true }
);

export default mongoose.model("RecurringPayment", recurringPaymentSchema);
