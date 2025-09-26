const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const {
  getAllScreenings,
  createScreening,
  updateScreening,
  deleteScreening
} = require("../controllers/screeningsController");

// Get all screenings
router.get("/", authenticateToken, getAllScreenings);

// Create new screening
router.post("/", authenticateToken, createScreening);

// Update screening
router.put("/:id", authenticateToken, updateScreening);

// Delete screening
router.delete("/:id", authenticateToken, deleteScreening);

module.exports = router;
