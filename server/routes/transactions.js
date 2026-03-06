const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");

// GET all transactions (with optional filters)
router.get("/", async (req, res) => {
  try {
    const { type, category, startDate, endDate, search } = req.query;
    const filter = {};

    if (type && type !== "all") filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single transaction
router.get("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    res.json({ success: true, data: transaction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET summary stats
router.get("/stats/summary", async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const summary = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    stats.forEach((s) => {
      if (s._id === "income") { summary.income = s.total; summary.incomeCount = s.count; }
      if (s._id === "expense") { summary.expense = s.total; summary.expenseCount = s.count; }
    });
    summary.balance = summary.income - summary.expense;

    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create transaction
router.post("/", async (req, res) => {
  try {
    const { description, amount, type, category, date, notes } = req.body;
    const transaction = await Transaction.create({ description, amount, type, category, date, notes });
    res.status(201).json({ success: true, data: transaction });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update transaction
router.put("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    res.json({ success: true, data: transaction });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE transaction
router.delete("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }
    res.json({ success: true, message: "Transaction deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE all transactions (for testing)
router.delete("/", async (req, res) => {
  try {
    await Transaction.deleteMany({});
    res.json({ success: true, message: "All transactions deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
