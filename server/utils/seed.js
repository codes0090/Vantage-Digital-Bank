import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import Bill from "../models/Bill.js";

dotenv.config();

const categories = ["Groceries", "Utilities", "Rent", "Investments", "Misc"];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Clearing old demo data...");

  const existingUser = await User.findOne({ username: "sara.ahmed" });
  if (existingUser) {
    const oldAccounts = await Account.find({ user: existingUser._id }).select("_id");
    const oldAccountIds = oldAccounts.map((a) => a._id);
    await Transaction.deleteMany({ account: { $in: oldAccountIds } });
    await Account.deleteMany({ user: existingUser._id });
    await Bill.deleteMany({ user: existingUser._id });
    await User.deleteOne({ _id: existingUser._id });
  }

  const passwordHash = await bcrypt.hash("Password123!", 10);
  const pinHash = await bcrypt.hash("1234", 10);

  const user = await User.create({
    fullName: "Sara Ahmed",
    username: "sara.ahmed",
    mobileNumber: "+923001234567",
    passwordHash,
    pinHash,
  });

  const account = await Account.create({
    user: user._id,
    accountNumber: "07000001",
    accountType: "Current",
    balance: 245670,
    availableCredit: 45570,
  });

  await Account.create({
    user: user._id,
    accountNumber: "07000002",
    accountType: "Fixed Deposit",
    balance: 1000000,
    availableCredit: 0,
  });

  await Account.create({
    user: user._id,
    accountNumber: "07000003",
    accountType: "Mutual Fund",
    balance: 750000,
    availableCredit: 0,
  });

  let runningBalance = account.balance;
  const transactions = [];
  for (let i = 0; i < 15; i++) {
    const isCredit = i % 4 === 0;
    const amount = isCredit ? Math.floor(Math.random() * 20000) + 5000 : Math.floor(Math.random() * 5000) + 300;
    runningBalance = isCredit ? runningBalance + amount : runningBalance - amount;
    transactions.push({
      account: account._id,
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      description: isCredit ? "Monthly Salary Credit" : "ATM Withdrawal - I.I. Chundrigar Rd",
      referenceNumber: "07" + Math.floor(1000000 + Math.random() * 9000000),
      type: isCredit ? "credit" : "debit",
      category: isCredit ? "Misc" : categories[Math.floor(Math.random() * categories.length)],
      amount,
      balanceAfter: runningBalance,
    });
  }
  await Transaction.insertMany(transactions);

  await Bill.deleteMany({ user: user._id });
  await Bill.insertMany([
    {
      user: user._id,
      billerName: "K-Electric",
      billerType: "Electricity",
      accountReference: "ESCO-4471829",
      amountDue: 15000,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      user: user._id,
      billerName: "SSGC",
      billerType: "Gas",
      accountReference: "ICCO-8827104",
      amountDue: 4500,
      dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    },
    {
      user: user._id,
      billerName: "PTCL",
      billerType: "Internet",
      accountReference: "PTCL-119203",
      amountDue: 3200,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: "Overdue",
    },
  ]);

  console.log("Seed complete.");
  console.log("Login with -> username: sara.ahmed | password: Password123! | PIN: 1234");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
