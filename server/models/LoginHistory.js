import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ipAddress: { type: String },
    device: { type: String, default: "Unknown Device" },
    status: { type: String, enum: ["Success", "Failed"], default: "Success" },
    loginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("LoginHistory", loginHistorySchema);
