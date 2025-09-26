const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const {
  getAllVaccinations,
  createVaccination,
  updateVaccination,
  deleteVaccination
} = require("../controllers/vaccinationsController");

// Get all vaccinations
router.get("/", authenticateToken, getAllVaccinations);

// Create new vaccination
router.post("/", authenticateToken, createVaccination);

// Update vaccination
router.put("/:id", authenticateToken, updateVaccination);

// Delete vaccination
router.delete("/:id", authenticateToken, deleteVaccination);

module.exports = router;
