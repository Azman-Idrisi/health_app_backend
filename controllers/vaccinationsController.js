const pool = require("../db/pool");

// Get all vaccinations
const getAllVaccinations = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM vaccinations");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new vaccination
const createVaccination = async (req, res) => {
  const { patient_id, vaccine_type, date_administered, next_due_date , dosage } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO vaccinations (patient_id, vaccine_type, date_administered, next_due_date, dosage) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [patient_id, vaccine_type, date_administered, next_due_date, dosage]
    );
    res.status(201).json({ message: "Vaccination created successfully", vaccination: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update vaccination
const updateVaccination = async (req, res) => {
  const { id } = req.params;
  const { vaccine_type, date_administered, next_due_date, dosage } = req.body;
  try {
    const result = await pool.query(
      "UPDATE vaccinations SET vaccine_type=$1, date_administered=$2, next_due_date=$3, dosage=$4 WHERE vaccination_id=$5 RETURNING *",
      [vaccine_type, date_administered, next_due_date, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Vaccination not found" });
    }
    res.json({ message: "Vaccination updated successfully", vaccination: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete vaccination
const deleteVaccination = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM vaccinations WHERE vaccination_id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Vaccination not found" });
    }
    res.json({ message: "Vaccination deleted successfully", vaccination: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllVaccinations,
  createVaccination,
  updateVaccination,
  deleteVaccination
};
