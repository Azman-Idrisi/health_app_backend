const pool = require("../db/pool");

// Get all worker data entries
const getAllWorkerData = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT wd.*, w.name as worker_name 
      FROM worker_data wd 
      LEFT JOIN workers w ON wd.worker_id = w.worker_id 
      ORDER BY wd.visit_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get worker data by worker ID
const getWorkerDataByWorkerId = async (req, res) => {
  const { workerId } = req.params;
  try {
    const result = await pool.query(`
      SELECT wd.*, w.name as worker_name 
      FROM worker_data wd 
      LEFT JOIN workers w ON wd.worker_id = w.worker_id 
      WHERE wd.worker_id = $1 
      ORDER BY wd.visit_date DESC
    `, [workerId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get worker data for a specific date
const getWorkerDataByDate = async (req, res) => {
  const { date } = req.params;
  try {
    const result = await pool.query(`
      SELECT wd.*, w.name as worker_name 
      FROM worker_data wd 
      LEFT JOIN workers w ON wd.worker_id = w.worker_id 
      WHERE wd.visit_date = $1 
      ORDER BY w.name
    `, [date]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get worker data for a specific worker and date
const getWorkerDataByWorkerAndDate = async (req, res) => {
  const { workerId, date } = req.params;
  try {
    const result = await pool.query(`
      SELECT wd.*, w.name as worker_name 
      FROM worker_data wd 
      LEFT JOIN workers w ON wd.worker_id = w.worker_id 
      WHERE wd.worker_id = $1 AND wd.visit_date = $2
    `, [workerId, date]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Worker data not found for this date" });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create new worker data entry
const createWorkerData = async (req, res) => {
  const { worker_id, visit_date, patients_screened, synced } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO worker_data (worker_id, visit_date, patients_screened, synced) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [worker_id, visit_date, patients_screened || 0, synced || false]
    );
    res.status(201).json({ 
      message: "Worker data created successfully", 
      workerData: result.rows[0] 
    });
  } catch (err) {
    if (err.code === "23505") { // Unique constraint violation
      return res.status(400).json({ 
        message: "Worker data already exists for this date" 
      });
    }
    if (err.code === "23503") { // Foreign key constraint violation
      return res.status(400).json({ 
        message: "Invalid worker ID" 
      });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update worker data entry
const updateWorkerData = async (req, res) => {
  const { id } = req.params;
  const { worker_id, visit_date, patients_screened, synced } = req.body;
  try {
    const result = await pool.query(
      `UPDATE worker_data SET 
       worker_id = $1, visit_date = $2, patients_screened = $3, synced = $4 
       WHERE id = $5 RETURNING *`,
      [worker_id, visit_date, patients_screened, synced, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Worker data not found" });
    }
    
    res.json({ 
      message: "Worker data updated successfully", 
      workerData: result.rows[0] 
    });
  } catch (err) {
    if (err.code === "23505") { // Unique constraint violation
      return res.status(400).json({ 
        message: "Worker data already exists for this date" 
      });
    }
    if (err.code === "23503") { // Foreign key constraint violation
      return res.status(400).json({ 
        message: "Invalid worker ID" 
      });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update or create worker data (upsert)
const upsertWorkerData = async (req, res) => {
  const { worker_id, visit_date, patients_screened, synced } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO worker_data (worker_id, visit_date, patients_screened, synced) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (worker_id, visit_date) 
       DO UPDATE SET 
         patients_screened = EXCLUDED.patients_screened,
         synced = EXCLUDED.synced
       RETURNING *`,
      [worker_id, visit_date, patients_screened || 0, synced || false]
    );
    
    res.json({ 
      message: "Worker data saved successfully", 
      workerData: result.rows[0] 
    });
  } catch (err) {
    if (err.code === "23503") { // Foreign key constraint violation
      return res.status(400).json({ 
        message: "Invalid worker ID" 
      });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete worker data entry
const deleteWorkerData = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM worker_data WHERE id = $1 RETURNING *", 
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Worker data not found" });
    }
    
    res.json({ 
      message: "Worker data deleted successfully", 
      workerData: result.rows[0] 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Mark worker data as synced
const markAsSynced = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "UPDATE worker_data SET synced = true WHERE id = $1 RETURNING *",
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Worker data not found" });
    }
    
    res.json({ 
      message: "Worker data marked as synced", 
      workerData: result.rows[0] 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get unsynced worker data
const getUnsyncedWorkerData = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT wd.*, w.name as worker_name 
      FROM worker_data wd 
      LEFT JOIN workers w ON wd.worker_id = w.worker_id 
      WHERE wd.synced = false 
      ORDER BY wd.visit_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Bulk create worker data entries
const createWorkerDataBulk = async (req, res) => {
  const { workerDataEntries } = req.body;
  
  if (!Array.isArray(workerDataEntries) || workerDataEntries.length === 0) {
    return res.status(400).json({ message: "Invalid worker data entries" });
  }
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const insertedEntries = [];
    for (const entry of workerDataEntries) {
      const { worker_id, visit_date, patients_screened, synced } = entry;
      const result = await client.query(
        `INSERT INTO worker_data (worker_id, visit_date, patients_screened, synced) 
         VALUES ($1, $2, $3, $4) 
         ON CONFLICT (worker_id, visit_date) 
         DO UPDATE SET 
           patients_screened = EXCLUDED.patients_screened,
           synced = EXCLUDED.synced
         RETURNING *`,
        [worker_id, visit_date, patients_screened || 0, synced || false]
      );
      insertedEntries.push(result.rows[0]);
    }
    
    await client.query('COMMIT');
    res.status(201).json({ 
      message: "Worker data entries created successfully", 
      workerData: insertedEntries 
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};

module.exports = {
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
};
