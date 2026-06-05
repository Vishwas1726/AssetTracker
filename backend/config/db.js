const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "asset_user",
  password: process.env.DB_PASSWORD || "asset123",
  database: process.env.DB_NAME || "asset_tracker",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0
});

const initializeDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('Admin', 'Technician', 'Faculty') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS assets (
      asset_id VARCHAR(50) PRIMARY KEY,
      asset_name VARCHAR(150) NOT NULL,
      category VARCHAR(100) NOT NULL,
      lab_location VARCHAR(100) NOT NULL,
      status ENUM('Working', 'Damaged', 'Under Maintenance') NOT NULL DEFAULT 'Working',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS issues (
      issue_id INT AUTO_INCREMENT PRIMARY KEY,
      asset_id VARCHAR(50) NOT NULL,
      issue_description TEXT NOT NULL,
      lab_location VARCHAR(100) NOT NULL,
      reported_by VARCHAR(150) NOT NULL,
      status ENUM('Open', 'Accepted', 'Resolved') NOT NULL DEFAULT 'Open',
      technician_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_issues_asset FOREIGN KEY (asset_id) REFERENCES assets(asset_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
      CONSTRAINT fk_issues_technician FOREIGN KEY (technician_id) REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE SET NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS repair_logs (
      log_id INT AUTO_INCREMENT PRIMARY KEY,
      issue_id INT NOT NULL,
      asset_id VARCHAR(50) NOT NULL,
      technician_id INT NULL,
      action VARCHAR(100) NOT NULL,
      notes TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_repair_logs_issue FOREIGN KEY (issue_id) REFERENCES issues(issue_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
      CONSTRAINT fk_repair_logs_asset FOREIGN KEY (asset_id) REFERENCES assets(asset_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
      CONSTRAINT fk_repair_logs_technician FOREIGN KEY (technician_id) REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE SET NULL
    )
  `);
};

module.exports = { pool, initializeDatabase };
