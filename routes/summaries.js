const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const {
  getAllSummaries,
  createSummary,
  updateSummary,
  deleteSummary
} = require("../controllers/summariesController");

// Get all summaries
router.get("/", authenticateToken, getAllSummaries);

// Create new summary
router.post("/", authenticateToken, createSummary);

// Update summary
router.put("/:id", authenticateToken, updateSummary);

// Delete summary
router.delete("/:id", authenticateToken, deleteSummary);

module.exports = router;
