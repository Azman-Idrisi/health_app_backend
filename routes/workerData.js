const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const {
  getAllWorkerData,
  getWorkerDataByWorkerId,
  getWorkerDataByDate,
  getWorkerDataByWorkerAndDate,
  createWorkerData,
  updateWorkerData,
  upsertWorkerData,
  deleteWorkerData,
  markAsSynced,
  getUnsyncedWorkerData,
  createWorkerDataBulk
} = require("../controllers/workerDataController");

// ================== Worker Data Routes ==================

// Get all worker data entries
router.get("/", authenticateToken, getAllWorkerData);

// Get unsynced worker data
router.get("/unsynced", authenticateToken, getUnsyncedWorkerData);

// Get worker data by specific date
router.get("/date/:date", authenticateToken, getWorkerDataByDate);

// Get worker data by worker ID
router.get("/worker/:workerId", authenticateToken, getWorkerDataByWorkerId);

// Get specific worker data by worker ID and date
router.get("/worker/:workerId/date/:date", authenticateToken, getWorkerDataByWorkerAndDate);

// Create new worker data entry
router.post("/", authenticateToken, createWorkerData);

// Bulk create worker data entries
router.post("/bulk", authenticateToken, createWorkerDataBulk);

// Upsert worker data (create or update)
router.post("/upsert", authenticateToken, upsertWorkerData);

// Update worker data entry
router.put("/:id", authenticateToken, updateWorkerData);

// Mark worker data as synced
router.patch("/:id/sync", authenticateToken, markAsSynced);

// Delete worker data entry
router.delete("/:id", authenticateToken, deleteWorkerData);

module.exports = router;
