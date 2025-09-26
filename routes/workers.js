const express = require("express");
const router = express.Router();
const { registerWorker, loginWorker } = require("../controllers/workersController");

// Worker registration
router.post("/register", registerWorker);

// Worker login
router.post("/login", loginWorker);

module.exports = router;
