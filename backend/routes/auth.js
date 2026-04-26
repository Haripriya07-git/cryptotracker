const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../models/middleware/authMiddleware");

const router = express.Router();
const emailRegex = /\S+@\S+\.\S+/;
const MIN_PASSWORD_LENGTH = 6;

const validateAuthInput = ({ username, email, password, requireUsername }) => {
  const normalizedEmail = email?.trim().toLowerCase();

  if ((requireUsername && !username?.trim()) || !normalizedEmail || !password) {
    return { error: "All required fields must be provided" };
  }

  if (!emailRegex.test(normalizedEmail)) {
    return { error: "Invalid email format" };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    };
  }

  return { normalizedEmail };
};

const buildToken = (user, role) =>
  jwt.sign(
    { id: user._id, email: user.email, role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

const buildAuthPayload = (user, message) => {
  const role = "user";

  return {
    token: buildToken(user, role),
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role,
    },
    message,
  };
};

router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const validation = validateAuthInput({
      username,
      email,
      password,
      requireUsername: true,
    });

    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { normalizedEmail } = validation;
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ error: "Already registered. Please log in." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      username: username.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    await user.save();

    return res.status(201).json({
      message: "Signup successful. Please log in to open your dashboard.",
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Signup failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const validation = validateAuthInput({
      email,
      password,
      requireUsername: false,
    });

    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { normalizedEmail } = validation;
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({ error: "No account found with these credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    return res.json(buildAuthPayload(user, "Login successful"));
  } catch (err) {
    return res.status(500).json({ error: err.message || "Login failed" });
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "_id username email role createdAt"
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: "user",
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Unable to fetch profile" });
  }
});

module.exports = router;
