const pool = require("../db/pool");


// Bulk create patients
const createPatientsBulk = async (req, res) => {
  const patients = req.body.patients; // Expect an array of patient objects

  if (!Array.isArray(patients) || patients.length === 0) {
    return res.status(400).json({ message: "No patients provided" });
  }

  try {
    const insertedPatients = [];
    const duplicatePatients = [];

    for (const patient of patients) {
      const { name, age, village, contact_info } = patient;

      const existing = await pool.query(
        "SELECT * FROM patients WHERE name=$1 AND age=$2 AND contact_info=$3",
        [name, age, contact_info]
      );

      if (existing.rows.length > 0) {
        duplicatePatients.push(patient);
        continue;
      }

      const result = await pool.query(
        "INSERT INTO patients (name, age, village, contact_info) VALUES ($1,$2,$3,$4) RETURNING *",
        [name, age, village, contact_info]
      );

      insertedPatients.push(result.rows[0]);
    }

    res.status(201).json({
      message: "Bulk insert completed",
      insertedCount: insertedPatients.length,
      duplicates: duplicatePatients,
      insertedPatients
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// Get all patients
const getAllPatients = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM patients");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new patient with duplicate handling
const createPatient = async (req, res) => {
  const { name, age, village, contact_info } = req.body;

  try {
    // Check for duplicate patient: name + age + contact_info
    const existing = await pool.query(
      "SELECT * FROM patients WHERE name=$1 AND age=$2 AND contact_info=$3",
      [name, age, contact_info]
    );

    if (existing.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Patient with same name, age, and phone number already exists" });
    }

    const result = await pool.query(
      "INSERT INTO patients (name, age, village, contact_info) VALUES ($1,$2,$3,$4) RETURNING *",
      [name, age, village, contact_info]
    );

    res.status(201).json({ message: "Patient created successfully", patient: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  const { id } = req.params;
  const { name, age, village, contact_info } = req.body;

  try {
    const existing = await pool.query(
      "SELECT * FROM patients WHERE name=$1 AND age=$2 AND contact_info=$3 AND patient_id<>$4",
      [name, age, contact_info, id]
    );

    if (existing.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Another patient with same name, age, and phone number exists" });
    }

    const result = await pool.query(
      "UPDATE patients SET name=$1, age=$2, village=$3, contact_info=$4 WHERE patient_id=$5 RETURNING *",
      [name, age, village, contact_info, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({ message: "Patient updated successfully", patient: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM patients WHERE patient_id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.json({ message: "Patient deleted successfully", patient: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all screenings for a patient
const getPatientScreenings = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM health_screenings WHERE patient_id=$1", [id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all vaccinations for a patient
const getPatientVaccinations = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM vaccinations WHERE patient_id=$1", [id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllPatients,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientScreenings,
  getPatientVaccinations,
  createPatientsBulk
};
