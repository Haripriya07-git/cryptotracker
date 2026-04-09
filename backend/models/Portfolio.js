const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema({
  userId: String,
  coin: String,
  quantity: Number,
  price: Number,
  type: String, // BUY / SELL
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Portfolio", portfolioSchema);