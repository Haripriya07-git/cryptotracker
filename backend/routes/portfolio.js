const express = require("express");
const Portfolio = require("../models/Portfolio");
const authMiddleware = require("../models/middleware/authMiddleware");

const router = express.Router();

router.post("/trade", authMiddleware, async (req, res) => {
  try {
    const { coin, quantity, price, type } = req.body;
    const numericQuantity = Number(quantity);
    const numericPrice = Number(price);
    const normalizedType = String(type || "").toUpperCase();

    if (!coin || !numericQuantity || numericQuantity <= 0) {
      return res.status(400).json({ error: "Invalid quantity" });
    }

    if (!numericPrice || numericPrice <= 0) {
      return res.status(400).json({ error: "Invalid price" });
    }

    if (!["BUY", "SELL"].includes(normalizedType)) {
      return res.status(400).json({ error: "Invalid trade type" });
    }

    if (normalizedType === "SELL") {
      const existingTrades = await Portfolio.find({
        userId: req.user.id,
        coin,
      });

      const availableQuantity = existingTrades.reduce((total, trade) => {
        return trade.type === "BUY"
          ? total + trade.quantity
          : total - trade.quantity;
      }, 0);

      if (numericQuantity > availableQuantity) {
        return res.status(400).json({
          error: "Not enough balance to sell this amount",
        });
      }
    }

    const trade = new Portfolio({
      userId: req.user.id,
      coin,
      quantity: numericQuantity,
      price: numericPrice,
      type: normalizedType,
    });

    await trade.save();

    res.json({ message: "Trade saved" });
  } catch (err) {
    res.status(500).json({ error: "Trade failed" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await Portfolio.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Error fetching portfolio" });
  }
});

module.exports = router;
