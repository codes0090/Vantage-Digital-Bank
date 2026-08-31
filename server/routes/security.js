import express from "express";
import LoginHistory from "../models/LoginHistory.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/login-history", protect, async (req, res) => {
  try {
    const history = await LoginHistory.find({ user: req.userId }).sort({ loginAt: -1 }).limit(20);
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch login history", error: err.message });
  }
});

export default router;
