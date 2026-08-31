import express from "express";
import Beneficiary from "../models/Beneficiary.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const beneficiaries = await Beneficiary.find({ user: req.userId }).sort({ isFavorite: -1, name: 1 });
    res.json(beneficiaries);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch beneficiaries", error: err.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { name, accountNumber, bankName, nickname } = req.body;
    if (!name || !accountNumber) {
      return res.status(400).json({ message: "Name and account number are required" });
    }
    const beneficiary = await Beneficiary.create({
      user: req.userId,
      name,
      accountNumber,
      bankName,
      nickname,
    });
    res.status(201).json(beneficiary);
  } catch (err) {
    res.status(500).json({ message: "Could not add beneficiary", error: err.message });
  }
});

router.put("/:id", protect, async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    if (!beneficiary) return res.status(404).json({ message: "Beneficiary not found" });
    res.json(beneficiary);
  } catch (err) {
    res.status(500).json({ message: "Could not update beneficiary", error: err.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!beneficiary) return res.status(404).json({ message: "Beneficiary not found" });
    res.json({ message: "Beneficiary removed" });
  } catch (err) {
    res.status(500).json({ message: "Could not delete beneficiary", error: err.message });
  }
});

export default router;
