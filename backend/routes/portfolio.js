const express = require("express");
const router = express.Router();
const Portfolio = require("../models/Portfolio");
const jwt = require("jsonwebtoken");

// ================= MIDDLEWARE =================
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ error: "No token ❌" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token ❌" });
  }
};

// ================= BUY / SELL =================
router.post("/trade", authMiddleware, async (req, res) => {
  try {
    const { coin, quantity, price, type } = req.body;

    const trade = new Portfolio({
      userId: req.user, // ✅ from token
      coin,
      quantity,
      price,
      type,
    });

    await trade.save();

    res.json({ message: "Trade saved ✅" });

  } catch (err) {
    res.status(500).json({ error: "Trade failed ❌" });
  }
});

// ================= GET PORTFOLIO =================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await Portfolio.find({ userId: req.user });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Error fetching portfolio ❌" });
  }
});

module.exports = router;