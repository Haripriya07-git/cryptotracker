require("dotenv").config({ path: "./.env" });

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// ================= IMPORT ROUTES =================
const authRoutes = require("./routes/auth");
const portfolioRoutes = require("./routes/portfolio"); // ✅ NEW

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= DEBUG ENV =================
console.log("PORT:", process.env.PORT);
console.log(
  "MONGO_URI:",
  process.env.MONGO_URI ? "Loaded ✅" : "Missing ❌"
);
console.log(
  "JWT_SECRET:",
  process.env.JWT_SECRET ? "Loaded ✅" : "Missing ❌"
);

// ================= DATABASE =================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("DB Error:", err));

// ================= ROUTES =================

// ROOT
app.get("/", (req, res) => {
  res.send("Server is running ✅");
});

// TEST ROUTE
app.get("/test", (req, res) => {
  res.json({ message: "Backend working ✅" });
});

// AUTH ROUTES
app.use("/api/auth", authRoutes);

// ✅ PORTFOLIO ROUTES (VERY IMPORTANT)
app.use("/api/portfolio", portfolioRoutes);

// ================= 404 HANDLER =================
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found ❌",
    path: req.originalUrl, // helps debugging
  });
});

// ================= GLOBAL ERROR =================
app.use((err, req, res, next) => {
  console.error("🔥 ERROR:", err.stack);

  res.status(500).json({
    message: "Something went wrong ❌",
    error: err.message,
  });
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});