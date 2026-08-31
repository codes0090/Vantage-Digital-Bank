import express from "express";
import RecurringPayment from "../models/RecurringPayment.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const payments = await RecurringPayment.find({ user: req.userId }).populate("fromAccount");
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch recurring payments", error: err.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { fromAccount, recipientName, amount, frequency, nextRunDate, category } = req.body;
    if (!fromAccount || !recipientName || !amount || !nextRunDate) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const payment = await RecurringPayment.create({
      user: req.userId,
      fromAccount,
      recipientName,
      amount,
      frequency,
      nextRunDate,
      category,
    });
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ message: "Could not create recurring payment", error: err.message });
  }
});

router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;
    const payment = await RecurringPayment.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { status },
      { new: true }
    );
    if (!payment) return res.status(404).json({ message: "Recurring payment not found" });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: "Could not update recurring payment", error: err.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const payment = await RecurringPayment.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!payment) return res.status(404).json({ message: "Recurring payment not found" });
    res.json({ message: "Recurring payment cancelled and removed" });
  } catch (err) {
    res.status(500).json({ message: "Could not delete recurring payment", error: err.message });
  }
});

export default router;
