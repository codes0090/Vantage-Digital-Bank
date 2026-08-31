import mongoose from "mongoose";

const billSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    billerName: { type: String, required: true }, // e.g. K-Electric, SSGC, PTCL
    billerType: {
      type: String,
      enum: ["Electricity", "Gas", "Internet", "Water", "Mobile"],
      default: "Electricity",
    },
    accountReference: { type: String, required: true }, // consumer number
    amountDue: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["Unpaid", "Paid", "Overdue"], default: "Unpaid" },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Bill", billSchema);
