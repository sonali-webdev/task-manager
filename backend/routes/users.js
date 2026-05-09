const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

router.get("/", adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort([["createdAt", -1]]);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
});

module.exports = router;
