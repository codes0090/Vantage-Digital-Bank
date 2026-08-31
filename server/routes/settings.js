import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route GET /api/settings/profile
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-passwordHash -pinHash -otpCode -otpExpires");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch profile", error: err.message });
  }
});

// @route PUT /api/settings/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { fullName } = req.body;
    const user = await User.findByIdAndUpdate(req.userId, { fullName }, { new: true }).select(
      "-passwordHash -pinHash -otpCode -otpExpires"
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Could not update profile", error: err.message });
  }
});

// @route PUT /api/settings/password
router.put("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: "Your session is out of date. Please log out and log back in." });
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: "Current password is incorrect" });

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Could not update password", error: err.message });
  }
});

// @route PUT /api/settings/pin
router.put("/pin", protect, async (req, res) => {
  try {
    const { currentPin, newPin } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: "Your session is out of date. Please log out and log back in." });
    const isMatch = await bcrypt.compare(currentPin, user.pinHash);
    if (!isMatch) return res.status(401).json({ message: "Current PIN is incorrect" });

    user.pinHash = await bcrypt.hash(newPin, 10);
    await user.save();
    res.json({ message: "SecurePIN updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Could not update PIN", error: err.message });
  }
});

// @route PUT /api/settings/theme
router.put("/theme", protect, async (req, res) => {
  try {
    const { theme } = req.body;
    const user = await User.findByIdAndUpdate(req.userId, { theme }, { new: true });
    res.json({ theme: user.theme });
  } catch (err) {
    res.status(500).json({ message: "Could not update theme", error: err.message });
  }
});

// @route PUT /api/settings/security-toggles (biometrics / 2FA)
router.put("/security-toggles", protect, async (req, res) => {
  try {
    const { biometricsEnabled, twoFAEnabled } = req.body;
    const update = {};
    if (biometricsEnabled !== undefined) update.biometricsEnabled = biometricsEnabled;
    if (twoFAEnabled !== undefined) update.twoFAEnabled = twoFAEnabled;
    const user = await User.findByIdAndUpdate(req.userId, update, { new: true }).select(
      "-passwordHash -pinHash -otpCode -otpExpires"
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Could not update security settings", error: err.message });
  }
});

export default router;
