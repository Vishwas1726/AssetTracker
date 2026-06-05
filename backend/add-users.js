require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('./config/db');

async function addUsers() {
  try {
    const hash = await bcrypt.hash('123', 12);
    
    // Add Faculty
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)",
      ["Faculty User", "faculty@gmail.com", hash, "Faculty"]
    );
    console.log("Successfully added/updated faculty@gmail.com");

    // Add Technician
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)",
      ["Technician User", "technician@gmail.com", hash, "Technician"]
    );
    console.log("Successfully added/updated technician@gmail.com");
    
  } catch(e) {
    console.error("Error adding users:", e);
  }
  process.exit(0);
}

addUsers();
