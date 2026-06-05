require("dotenv").config();
const { pool } = require("./config/db");

async function check() {
  try {
    const [rows] = await pool.query("DESCRIBE issues");
    console.log(rows.map(r => r.Field));
  } catch (e) {
    console.error(e);
  }
  process.exit(0);
}

check();
