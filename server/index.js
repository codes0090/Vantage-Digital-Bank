import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import accountRoutes from "./routes/accounts.js";
import transactionRoutes from "./routes/transactions.js";
import transferRoutes from "./routes/transfer.js";
import beneficiaryRoutes from "./routes/beneficiaries.js";
import notificationRoutes from "./routes/notifications.js";
import recurringPaymentRoutes from "./routes/recurringPayments.js";
import settingsRoutes from "./routes/settings.js";
import securityRoutes from "./routes/security.js";
import billRoutes from "./routes/bills.js";

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "*", credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/transfer", transferRoutes);
app.use("/api/beneficiaries", beneficiaryRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/recurring-payments", recurringPaymentRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/security", securityRoutes);
app.use("/api/bills", billRoutes);

app.get("/api/health", (req, res) => res.json({ status: "ok", bank: "Vantage Digital Bank" }));

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Vantage Bank API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
