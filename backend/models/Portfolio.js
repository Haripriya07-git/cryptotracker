const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  coin: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  type: {
    type: String,
    enum: ["BUY", "SELL"],
    required: true,
  }, // BUY / SELL
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Portfolio", portfolioSchema);
