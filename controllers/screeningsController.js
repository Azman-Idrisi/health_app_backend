const pool = require("../db/pool");

// Get all screenings
const getAllScreenings = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM health_screenings");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new screening
const createScreening = async (req, res) => {
  const { patient_id, blood_pressure, weight, symptoms, temperature } = req.body; // include temperature
  try {
    const result = await pool.query(
      "INSERT INTO health_screenings (patient_id, blood_pressure, weight, symptoms, temperature) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [patient_id, blood_pressure, weight, symptoms, temperature]
    );
    res.status(201).json({ message: "Screening created successfully", screening: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update screening
const updateScreening = async (req, res) => {
  const { id } = req.params;
  const { blood_pressure, weight, symptoms, temperature } = req.body; // include temperature
  try {
    const result = await pool.query(
      "UPDATE health_screenings SET blood_pressure=$1, weight=$2, symptoms=$3, temperature=$4 WHERE screening_id=$5 RETURNING *",
      [blood_pressure, weight, symptoms, temperature, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Screening not found" });
    }
    res.json({ message: "Screening updated successfully", screening: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete screening
const deleteScreening = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM health_screenings WHERE screening_id=$1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Screening not found" });
    }
    res.json({ message: "Screening deleted successfully", screening: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllScreenings,
  createScreening,
  updateScreening,
  deleteScreening
};
