const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const pool = require("../db"); // o como tengas PostgreSQL

router.get("/me", auth, async (req, res) => {
  const { id } = req.user;

  const result = await pool.query(
    "SELECT id, name, email, trial_ends_at FROM users WHERE id = $1",
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(result.rows[0]);
});

module.exports = router;
