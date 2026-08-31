import express from "express";
import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route GET /api/transactions  -> full statement & history (with filters)
router.get("/", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId }).select("_id");
    const accountIds = accounts.map((a) => a._id);

    const { type, status, dateFrom, dateTo, search, accountId } = req.query;
    const filter = { account: accountId ? accountId : { $in: accountIds } };
    if (type) filter.type = type;
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }
    if (search) filter.description = { $regex: search, $options: "i" };

    const transactions = await Transaction.find(filter).sort({ date: -1 }).limit(200);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch transactions", error: err.message });
  }
});

// @route GET /api/transactions/spending-breakdown -> pie chart data
router.get("/spending-breakdown", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId }).select("_id");
    const accountIds = accounts.map((a) => a._id);

    const breakdown = await Transaction.aggregate([
      { $match: { account: { $in: accountIds }, type: "debit" } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
    ]);

    const totalIncome = await Transaction.aggregate([
      { $match: { account: { $in: accountIds }, type: "credit" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalExpense = await Transaction.aggregate([
      { $match: { account: { $in: accountIds }, type: "debit" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    res.json({
      breakdown,
      totalIncome: totalIncome[0]?.total || 0,
      totalExpense: totalExpense[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not compute breakdown", error: err.message });
  }
});

// @route GET /api/transactions/export/pdf
router.get("/export/pdf", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId }).select("_id");
    const accountIds = accounts.map((a) => a._id);
    const transactions = await Transaction.find({ account: { $in: accountIds } }).sort({ date: -1 }).limit(100);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=vantage-statement.pdf");

    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);

    doc.fontSize(18).fillColor("#0f1f38").text("Vantage Digital Bank", { align: "left" });
    doc.fontSize(11).fillColor("#666").text("Account Statement", { align: "left" });
    doc.moveDown();

    doc.fontSize(9).fillColor("#000");
    transactions.forEach((t) => {
      doc.text(
        `${new Date(t.date).toLocaleDateString()}  |  ${t.description}  |  ${t.referenceNumber}  |  ${
          t.type === "credit" ? "+" : "-"
        }Rs. ${t.amount.toLocaleString()}  |  Balance: Rs. ${t.balanceAfter.toLocaleString()}`
      );
      doc.moveDown(0.3);
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ message: "Could not generate PDF", error: err.message });
  }
});

// @route GET /api/transactions/export/excel
router.get("/export/excel", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId }).select("_id");
    const accountIds = accounts.map((a) => a._id);
    const transactions = await Transaction.find({ account: { $in: accountIds } }).sort({ date: -1 }).limit(100);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Statement");

    sheet.columns = [
      { header: "Date", key: "date", width: 15 },
      { header: "Description", key: "description", width: 30 },
      { header: "Reference #", key: "referenceNumber", width: 15 },
      { header: "Type", key: "type", width: 10 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Balance", key: "balanceAfter", width: 15 },
    ];

    transactions.forEach((t) => {
      sheet.addRow({
        date: new Date(t.date).toLocaleDateString(),
        description: t.description,
        referenceNumber: t.referenceNumber,
        type: t.type,
        amount: t.amount,
        balanceAfter: t.balanceAfter,
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=vantage-statement.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ message: "Could not generate Excel file", error: err.message });
  }
});

// @route GET /api/transactions/monthly-performance -> last 6 months income vs expense (real data)
router.get("/monthly-performance", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId }).select("_id");
    const accountIds = accounts.map((a) => a._id);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const results = await Transaction.aggregate([
      { $match: { account: { $in: accountIds }, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: "$date" }, month: { $month: "$date" }, type: "$type" },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthly = {};
    for (let i = 0; i < 6; i++) {
      const d = new Date(sixMonthsAgo);
      d.setMonth(d.getMonth() + i);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      monthly[key] = { month: monthNames[d.getMonth()], income: 0, expense: 0 };
    }

    results.forEach((r) => {
      const key = `${r._id.year}-${r._id.month}`;
      if (!monthly[key]) return;
      if (r._id.type === "credit") monthly[key].income = r.total;
      else monthly[key].expense = r.total;
    });

    res.json(Object.values(monthly));
  } catch (err) {
    res.status(500).json({ message: "Could not compute monthly performance", error: err.message });
  }
});

// @route GET /api/transactions/:id/receipt -> styled PDF receipt for one transaction
router.get("/:id/receipt", protect, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId });
    const accountIds = accounts.map((a) => a._id.toString());

    const transaction = await Transaction.findById(req.params.id).populate("account");
    if (!transaction || !accountIds.includes(transaction.account._id.toString())) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=receipt-${transaction.referenceNumber}.pdf`);

    const doc = new PDFDocument({ margin: 50, size: "A5" });
    doc.pipe(res);

    doc.fontSize(20).fillColor("#0b1d33").text("Vantage Digital Bank", { align: "center" });
    doc.fontSize(10).fillColor("#a6793d").text("TRANSACTION RECEIPT", { align: "center" });
    doc.moveDown(1.5);

    doc.moveTo(50, doc.y).lineTo(345, doc.y).strokeColor("#a6793d").stroke();
    doc.moveDown();

    const row = (label, value) => {
      doc.fontSize(10).fillColor("#666").text(label, 50, doc.y, { continued: true });
      doc.fillColor("#0b1d33").text(`  ${value}`, { align: "right" });
      doc.moveDown(0.6);
    };

    row("Reference #:", transaction.referenceNumber);
    row("Date:", new Date(transaction.date).toLocaleString());
    row("Description:", transaction.description);
    row("Type:", transaction.type === "credit" ? "Credit" : "Debit");
    row("Amount:", `Rs. ${transaction.amount.toLocaleString()}`);
    row("Balance After:", `Rs. ${transaction.balanceAfter.toLocaleString()}`);
    row("Account:", transaction.account.accountNumber);

    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(345, doc.y).strokeColor("#a6793d").stroke();
    doc.moveDown();
    doc.fontSize(8).fillColor("#999").text("This is a system-generated receipt from Vantage Digital Bank.", { align: "center" });

    doc.end();
  } catch (err) {
    res.status(500).json({ message: "Could not generate receipt", error: err.message });
  }
});

export default router;
