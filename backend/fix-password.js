require("dotenv").config();
const bcrypt = require("bcryptjs");
const { pool } = require("./config/db");

async function fixAdminPassword() {
  try {
    const hash = await bcrypt.hash("123", 12);
    const [result] = await pool.query(
      "UPDATE users SET password_hash = ? WHERE email = ?",
      [hash, "admin@gmail.com"]
    );
    console.log("Password successfully hashed and updated for admin@gmail.com!");
    console.log("Rows affected:", result.affectedRows);
  } catch (error) {
    console.error("Error updating password:", error);
  } finally {
    process.exit(0);
  }
}

fixAdminPassword();
