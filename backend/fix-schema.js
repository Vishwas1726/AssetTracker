require("dotenv").config();
const { pool } = require("./config/db");

async function fixSchema() {
  const tables = ["users", "assets", "issues", "repair_logs"];
  
  for (const table of tables) {
    try {
      await pool.query(`ALTER TABLE ${table} ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
      console.log(`Added created_at to ${table}`);
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log(`created_at already exists in ${table}`);
      } else {
        console.error(`Error adding to ${table}:`, e.message);
      }
    }
    
    // issues and assets also have updated_at according to db.js
    if (table === "issues" || table === "assets") {
      try {
        await pool.query(`ALTER TABLE ${table} ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
        console.log(`Added updated_at to ${table}`);
      } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') {
          console.log(`updated_at already exists in ${table}`);
        } else {
          console.error(`Error adding updated_at to ${table}:`, e.message);
        }
      }
    }
  }
  
  console.log("Schema fix complete.");
  process.exit(0);
}

fixSchema();
