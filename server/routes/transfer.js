import express from "express";
import bcrypt from "bcryptjs";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { createNotification } from "../utils/notify.js";

const router = express.Router();

// @route POST /api/transfer  -> initiate transfer, protected by SecurePIN
router.post("/", protect, async (req, res) => {
  try {
    const { fromAccountId, toAccountId, recipientName, amount, purpose, pin } = req.body;

    if (!fromAccountId || !recipientName || !amount || !pin) {
      return res.status(400).json({ message: "Missing required transfer details" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ message: "Your session is out of date. Please log out and log back in." });
    }
    const pinValid = await bcrypt.compare(pin, user.pinHash);
    if (!pinValid) {
      return res.status(401).json({ message: "Incorrect SecurePIN" });
    }

    const account = await Account.findOne({ _id: fromAccountId, user: req.userId });
    if (!account) return res.status(404).json({ message: "Source account not found" });

    if (account.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    account.balance -= amount;
    await account.save();

    const referenceNumber = "07" + Math.floor(1000000 + Math.random() * 9000000);
    const transaction = await Transaction.create({
      account: account._id,
      description: `Transfer to ${recipientName}`,
      referenceNumber,
      type: "debit",
      category: "Transfer",
      amount,
      balanceAfter: account.balance,
    });

    // True between-my-accounts transfer: credit the destination account too.
    if (toAccountId) {
      const toAccount = await Account.findOne({ _id: toAccountId, user: req.userId });
      if (toAccount) {
        toAccount.balance += Number(amount);
        await toAccount.save();
        await Transaction.create({
          account: toAccount._id,
          description: `Transfer from ${account.accountType} Account`,
          referenceNumber,
          type: "credit",
          category: "Transfer",
          amount,
          balanceAfter: toAccount.balance,
        });
      }
    }

    await createNotification(req.userId, {
      type: "transfer",
      title: "Transfer Successful",
      message: `Rs. ${amount.toLocaleString()} sent to ${recipientName}.`,
    });

    if (account.balance < 5000) {
      await createNotification(req.userId, {
        type: "low_balance",
        title: "Low Balance Alert",
        message: `Your ${account.accountType} account balance has dropped below Rs. 5,000.`,
      });
    }

    res.json({
      message: "Transfer completed successfully",
      transaction,
      newBalance: account.balance,
      purpose,
      referenceNumber,
    });
  } catch (err) {
    res.status(500).json({ message: "Transfer failed", error: err.message });
  }
});

export default router;
