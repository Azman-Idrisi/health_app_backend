const pool = require("../db/pool");

// Get all summaries
const getAllSummaries = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM daily_summary");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new summary
const createSummary = async (req, res) => {
  const { village, people_screened, notes } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO daily_summary (village, people_screened, notes) VALUES ($1,$2,$3) RETURNING *",
      [village, people_screened, notes]
    );
    res.status(201).json({ message: "Summary created successfully", summary: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update summary
const updateSummary = async (req, res) => {
  const { id } = req.params;
  const { village, people_screened, notes } = req.body;
  try {
    const result = await pool.query(
      "UPDATE daily_summary SET village=$1, people_screened=$2, notes=$3 WHERE summary_id=$4 RETURNING *",
      [village, people_screened, notes, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Summary not found" });
    }
    res.json({ message: "Summary updated successfully", summary: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete summary
const deleteSummary = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM daily_summary WHERE summary_id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Summary not found" });
    }
    res.json({ message: "Summary deleted successfully", summary: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllSummaries,
  createSummary,
  updateSummary,
  deleteSummary
};
