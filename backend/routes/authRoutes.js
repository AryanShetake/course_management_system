const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { success, error } = require("../utils/apiResponse");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json(error("Email and password are required"));

  const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json(error("Invalid email or password"));
  if (user.status !== "active")
    return res.status(403).json(error("Account is inactive"));

  const token = jwt.sign({ userId: user.user_id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

  res.json(
    success({
      userId: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    })
  );
});

module.exports = router;
