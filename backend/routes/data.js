const express = require("express");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../models/middleware/authMiddleware");
const Watchlist = require("../models/Watchlist");
const Feedback = require("../models/Feedback");

const router = express.Router();

const getOptionalUser = (req) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      return null;
    }

    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

router.get("/watchlist", authMiddleware, async (req, res) => {
  try {
    const items = await Watchlist.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });

    return res.json(items);
  } catch (err) {
    return res.status(500).json({ error: "Unable to load watchlist" });
  }
});

router.post("/watchlist", authMiddleware, async (req, res) => {
  try {
    const { coinId, name, image, symbol } = req.body;

    if (!coinId || !name || !image || !symbol) {
      return res.status(400).json({ error: "Missing watchlist fields" });
    }

    const item = await Watchlist.findOneAndUpdate(
      { userId: req.user.id, coinId },
      {
        userId: req.user.id,
        coinId,
        name,
        image,
        symbol,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(201).json({
      message: "Coin added to watchlist",
      item,
    });
  } catch (err) {
    return res.status(500).json({ error: "Unable to save watchlist item" });
  }
});

router.delete("/watchlist/:coinId", authMiddleware, async (req, res) => {
  try {
    await Watchlist.findOneAndDelete({
      userId: req.user.id,
      coinId: req.params.coinId,
    });

    return res.json({ message: "Watchlist item removed" });
  } catch (err) {
    return res.status(500).json({ error: "Unable to remove watchlist item" });
  }
});

router.post("/feedback", async (req, res) => {
  try {
    const { username, email, phoneNumber, message } = req.body;
    const user = getOptionalUser(req);
    const normalizedEmail = email?.trim().toLowerCase();

    if (!username || !normalizedEmail || !phoneNumber || !message) {
      return res.status(400).json({
        error: "Username, email, phone number, and feedback are required",
      });
    }

    const feedback = new Feedback({
      userId: user?.id || null,
      username: username.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      message: message.trim(),
    });

    await feedback.save();

    return res.status(201).json({ message: "Feedback saved to MongoDB" });
  } catch (err) {
    return res.status(500).json({ error: "Unable to save feedback" });
  }
});

module.exports = router;
