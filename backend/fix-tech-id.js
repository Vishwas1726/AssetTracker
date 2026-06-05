require('dotenv').config();
const { pool } = require('./config/db');

async function fix() {
  try {
    await pool.query("ALTER TABLE issues ADD COLUMN technician_id INT NULL");
    await pool.query("ALTER TABLE issues ADD CONSTRAINT fk_issues_technician FOREIGN KEY (technician_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE SET NULL");
    console.log("Added technician_id");
  } catch(e) {
    console.error(e.message);
  }
  process.exit(0);
}
fix();
