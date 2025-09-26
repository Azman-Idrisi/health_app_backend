const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const {
  getAllPatients,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientScreenings,
  getPatientVaccinations,
  createPatientsBulk,
} = require("../controllers/patientsController");

// ================== Patients Routes ==================

// Get all patients
router.get("/", authenticateToken, getAllPatients);

// Create new patient
router.post("/", authenticateToken, createPatient);

// Bulk create patients
router.post("/bulk", authenticateToken, createPatientsBulk); 

// Update patient
router.put("/:id", authenticateToken, updatePatient);

// Delete patient
router.delete("/:id", authenticateToken, deletePatient);

// Get all screenings for a patient
router.get("/:id/screenings", authenticateToken, getPatientScreenings);

// Get all vaccinations for a patient
router.get("/:id/vaccinations", authenticateToken, getPatientVaccinations);

module.exports = router;
