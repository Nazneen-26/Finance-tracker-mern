const express = require("express");
const router = express.Router();

const CATEGORIES = {
  expense: ["Housing", "Food", "Transport", "Entertainment", "Utilities", "Health", "Education", "Shopping", "Travel", "Other"],
  income: ["Salary", "Freelance", "Investment", "Business", "Gift", "Rental", "Other"],
};

router.get("/", (req, res) => {
  res.json({ success: true, data: CATEGORIES });
});

module.exports = router;
