const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// ================== SIGNUP ==================
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    console.log("Signup Request:", req.body); // ✅ DEBUG

    // ✅ VALIDATION
    if (!username || !email || !password) {
      return res.status(400).json({
        error: "All fields are required ❌",
      });
    }

    // ✅ EMAIL FORMAT CHECK
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: "Invalid email format ❌",
      });
    }

    // ✅ PASSWORD LENGTH CHECK
    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters ❌",
      });
    }

    // ✅ CHECK IF USER EXISTS
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        error: "User already exists ❌",
      });
    }

    // ✅ HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ CREATE USER
    const user = new User({
      username,
      email,
      password: hashedPassword,
    });

    await user.save();

    console.log("User created:", user.email); // ✅ DEBUG

    res.status(201).json({
      message: "Signup successful ✅",
    });

  } catch (err) {
    console.log("🔥 Signup Error:", err);

    res.status(500).json({
      error: err.message || "Signup failed ❌",
    });
  }
});


// ================== LOGIN ==================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Login Request:", req.body); // ✅ DEBUG

    // ✅ VALIDATION
    if (!email || !password) {
      return res.status(400).json({
        error: "All fields are required ❌",
      });
    }

    // ✅ FIND USER
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        error: "User not found ❌",
      });
    }

    // ✅ CHECK PASSWORD
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        error: "Wrong password ❌",
      });
    }

    // ✅ GENERATE JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    console.log("Login Success:", user.email); // ✅ DEBUG

    res.json({
      token,
      message: "Login successful ✅",
    });

  } catch (err) {
    console.log("🔥 Login Error:", err);

    res.status(500).json({
      error: err.message || "Login failed ❌",
    });
  }
});

module.exports = router;