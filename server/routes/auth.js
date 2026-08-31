import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Account from "../models/Account.js";
import { generateOTP } from "../utils/generateOTP.js";
import { createNotification } from "../utils/notify.js";
import LoginHistory from "../models/LoginHistory.js";

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });

// @route  POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { fullName, username, mobileNumber, password, pin } = req.body;
    if (!fullName || !username || !mobileNumber || !password || !pin) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existing = await User.findOne({ $or: [{ username }, { mobileNumber }] });
    if (existing) return res.status(409).json({ message: "User already exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    const pinHash = await bcrypt.hash(pin, 10);

    const user = await User.create({ fullName, username, mobileNumber, passwordHash, pinHash });

    // Create a starter current account for the new user
    const accountNumber = "07" + Math.floor(1000000 + Math.random() * 9000000);
    await Account.create({
      user: user._id,
      accountNumber,
      accountType: "Current",
      balance: 0,
      availableCredit: 0,
    });

    res.status(201).json({ message: "Account created successfully. Please sign in." });
  } catch (err) {
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
});

// @route  POST /api/auth/login   (Step 1: Sign In)
router.post("/login", async (req, res) => {
  try {
    const { usernameOrMobile, password } = req.body;
    const user = await User.findOne({
      $or: [{ username: usernameOrMobile }, { mobileNumber: usernameOrMobile }],
    });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    if (user.twoFAEnabled) {
      const otp = generateOTP(6);
      user.otpCode = otp;
      user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes
      await user.save();

      // In production this would be sent via SMS gateway.
      // Returned here only so the demo frontend can display it.
      return res.json({
        step: "2FA_REQUIRED",
        message: "OTP sent to your registered mobile number",
        demoOtp: otp,
        userId: user._id,
        maskedMobile: user.mobileNumber.slice(0, 4) + "*****" + user.mobileNumber.slice(-2),
      });
    }

    const token = signToken(user._id);
    res.json({ step: "AUTHENTICATED", token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});

// @route  POST /api/auth/verify-otp  (Step 2: Secure Verification)
router.post("/verify-otp", async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.otpCode || user.otpCode !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    user.otpCode = undefined;
    user.otpExpires = undefined;
    user.lastLogin = new Date();
    await user.save();

    await LoginHistory.create({
      user: user._id,
      ipAddress: req.ip,
      device: req.headers["user-agent"] || "Unknown Device",
      status: "Success",
    });
    await createNotification(user._id, {
      type: "login",
      title: "New Sign-In Detected",
      message: "Your account was just signed into successfully via 2FA verification.",
    });

    const token = signToken(user._id);
    res.json({ step: "AUTHENTICATED", token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Verification failed", error: err.message });
  }
});

// @route  POST /api/auth/resend-otp
router.post("/resend-otp", async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = generateOTP(6);
    user.otpCode = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    await user.save();

    res.json({ message: "New code sent", demoOtp: otp });
  } catch (err) {
    res.status(500).json({ message: "Could not resend code", error: err.message });
  }
});

function sanitizeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    username: user.username,
    mobileNumber: user.mobileNumber,
    biometricsEnabled: user.biometricsEnabled,
    twoFAEnabled: user.twoFAEnabled,
  };
}

export default router;
