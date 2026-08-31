import express from "express";
import Bill from "../models/Bill.js";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import { protect } from "../middleware/auth.js";
import { createNotification } from "../utils/notify.js";

const router = express.Router();

// @route GET /api/bills
router.get("/", protect, async (req, res) => {
  try {
    const bills = await Bill.find({ user: req.userId }).sort({ dueDate: 1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch bills", error: err.message });
  }
});

// @route POST /api/bills  (create a bill manually / add a biller)
router.post("/", protect, async (req, res) => {
  try {
    const { billerName, billerType, accountReference, amountDue, dueDate } = req.body;
    if (!billerName || !accountReference || !amountDue || !dueDate) {
      return res.status(400).json({ message: "Missing required bill details" });
    }
    const bill = await Bill.create({
      user: req.userId,
      billerName,
      billerType,
      accountReference,
      amountDue,
      dueDate,
    });
    res.status(201).json(bill);
  } catch (err) {
    res.status(500).json({ message: "Could not add bill", error: err.message });
  }
});

// @route POST /api/bills/:id/pay
router.post("/:id/pay", protect, async (req, res) => {
  try {
    const { fromAccountId } = req.body;
    const bill = await Bill.findOne({ _id: req.params.id, user: req.userId });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    if (bill.status === "Paid") return res.status(400).json({ message: "This bill is already paid" });

    const account = await Account.findOne({ _id: fromAccountId, user: req.userId });
    if (!account) return res.status(404).json({ message: "Account not found" });
    if (account.balance < bill.amountDue) {
      return res.status(400).json({ message: "Insufficient balance to pay this bill" });
    }

    account.balance -= bill.amountDue;
    await account.save();

    const referenceNumber = "07" + Math.floor(1000000 + Math.random() * 9000000);
    const transaction = await Transaction.create({
      account: account._id,
      description: `Bill Payment - ${bill.billerName}`,
      referenceNumber,
      type: "debit",
      category: "Utilities",
      amount: bill.amountDue,
      balanceAfter: account.balance,
    });

    bill.status = "Paid";
    bill.paidAt = new Date();
    await bill.save();

    await createNotification(req.userId, {
      type: "bill_due",
      title: "Bill Paid Successfully",
      message: `Rs. ${bill.amountDue.toLocaleString()} paid to ${bill.billerName}.`,
    });

    res.json({ message: "Bill paid successfully", bill, transaction, newBalance: account.balance });
  } catch (err) {
    res.status(500).json({ message: "Could not pay bill", error: err.message });
  }
});

export default router;
