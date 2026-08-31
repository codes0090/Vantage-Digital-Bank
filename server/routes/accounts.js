import express from "express";
import Account from "../models/Account.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route GET /api/accounts   -> all accounts for logged-in user
router.get("/", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId });
    res.json(accounts);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch accounts", error: err.message });
  }
});

// @route GET /api/accounts/summary -> dashboard "at a glance" cards
router.get("/summary", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId });
    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
    const totalAvailableCredit = accounts.reduce((sum, a) => sum + a.availableCredit, 0);
    res.json({ accounts, totalBalance, totalAvailableCredit });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch summary", error: err.message });
  }
});

export default router;
