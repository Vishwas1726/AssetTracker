const { pool } = require("../config/db");

const getAssets = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const values = [];
    const where = [];

    if (search) {
      where.push("(asset_id LIKE ? OR asset_name LIKE ? OR category LIKE ? OR lab_location LIKE ?)");
      const term = `%${search}%`;
      values.push(term, term, term, term);
    }

    if (status) {
      where.push("status = ?");
      values.push(status);
    }

    const sql = `SELECT * FROM assets ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC`;
    const [assets] = await pool.query(sql, values);
    return res.json(assets);
  } catch (error) {
    return next(error);
  }
};

const getAssetMetrics = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status = 'Working') AS working,
        SUM(status = 'Damaged') AS damaged,
        SUM(status = 'Under Maintenance') AS underMaintenance
      FROM assets
    `);

    return res.json({
      total: Number(rows[0].total || 0),
      working: Number(rows[0].working || 0),
      damaged: Number(rows[0].damaged || 0),
      underMaintenance: Number(rows[0].underMaintenance || 0)
    });
  } catch (error) {
    return next(error);
  }
};

const getAssetChartMetrics = async (req, res, next) => {
  try {
    const [labDistribution] = await pool.query(`
      SELECT lab_location AS name, COUNT(*) AS value 
      FROM assets 
      GROUP BY lab_location
      ORDER BY value DESC
    `);
    
    const [categoryDistribution] = await pool.query(`
      SELECT category AS name, COUNT(*) AS value 
      FROM assets 
      GROUP BY category
      ORDER BY value DESC
    `);

    return res.json({ labDistribution, categoryDistribution });
  } catch (error) {
    return next(error);
  }
};

const createAsset = async (req, res, next) => {
  try {
    const { asset_id, asset_name, category, lab_location, status } = req.body;
    await pool.query(
      "INSERT INTO assets (asset_id, asset_name, category, lab_location, status) VALUES (?, ?, ?, ?, ?)",
      [asset_id, asset_name, category, lab_location, status]
    );

    return res.status(201).json({ message: "Asset added successfully" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      error.statusCode = 409;
      error.message = "Asset ID already exists";
    }
    return next(error);
  }
};

const updateAsset = async (req, res, next) => {
  try {
    const { asset_name, category, lab_location, status } = req.body;
    const [result] = await pool.query(
      "UPDATE assets SET asset_name = ?, category = ?, lab_location = ?, status = ? WHERE asset_id = ?",
      [asset_name, category, lab_location, status, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Asset not found" });
    }

    return res.json({ message: "Asset updated successfully" });
  } catch (error) {
    return next(error);
  }
};

const deleteAsset = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM assets WHERE asset_id = ?", [req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Asset not found" });
    }

    return res.json({ message: "Asset deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getAssets, getAssetMetrics, getAssetChartMetrics, createAsset, updateAsset, deleteAsset };
