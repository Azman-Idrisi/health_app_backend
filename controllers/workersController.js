const bcrypt = require("bcrypt");
const pool = require("../db/pool");
const { generateToken } = require("../middleware/auth");

// Register a new worker
const registerWorker = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO workers (name, email, password_hash) VALUES ($1,$2,$3) RETURNING worker_id,name,email",
      [name, email, hashedPassword]
    );

    res.status(201).json({ message: "Worker registered", worker: result.rows[0] });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({ message: "Email already registered" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Login worker
const loginWorker = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM workers WHERE email=$1", [email]);
    if (result.rows.length === 0)
      return res.status(400).json({ message: "Invalid credentials" });

    const worker = result.rows[0];
    const validPassword = await bcrypt.compare(password, worker.password_hash);
    if (!validPassword) return res.status(400).json({ message: "Invalid credentials" });

    // Create JWT token
    const token = generateToken({
      worker_id: worker.worker_id,
      name: worker.name,
      role: worker.role
    });

    res.json({ message: "Login successful", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  registerWorker,
  loginWorker
};
