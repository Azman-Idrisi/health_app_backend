const express = require("express");
require("dotenv").config();
const cors = require("cors");

// Import routes
const workersRoutes = require("./routes/workers");
const patientsRoutes = require("./routes/patients");
const screeningsRoutes = require("./routes/screenings");
const vaccinationsRoutes = require("./routes/vaccinations");
const summariesRoutes = require("./routes/summaries");
const workerDataRoutes = require("./routes/workerData");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Health check
app.get("/", (req, res) => {
  res.send("HealthReach Server is running");
});

// Routes
app.use("/workers", workersRoutes);
app.use("/patients", patientsRoutes);
app.use("/screenings", screeningsRoutes);
app.use("/vaccinations", vaccinationsRoutes);
app.use("/summaries", summariesRoutes);
app.use("/worker-data", workerDataRoutes);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));