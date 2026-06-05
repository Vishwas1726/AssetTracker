const { pool } = require("../config/db");

const reportIssue = async (req, res, next) => {
  try {
    const { asset_id, issue_description, lab_location, reported_by } = req.body;

    const [existing] = await pool.query(
      "SELECT COUNT(*) AS count FROM issues WHERE asset_id = ? AND status IN ('Open', 'Accepted')",
      [asset_id]
    );

    if (existing[0].count > 0) {
      return res.status(400).json({ message: "An active repair request already exists for this asset." });
    }

    await pool.query(
      "INSERT INTO issues (asset_id, issue_description, lab_location, reported_by, status) VALUES (?, ?, ?, ?, 'Open')",
      [asset_id, issue_description, lab_location, reported_by]
    );

    await pool.query("UPDATE assets SET status = 'Damaged' WHERE asset_id = ?", [asset_id]);

    return res.status(201).json({ message: "Issue reported successfully" });
  } catch (error) {
    return next(error);
  }
};

const getOpenIssues = async (req, res, next) => {
  try {
    const [issues] = await pool.query(`
      SELECT i.*, a.asset_name
      FROM issues i
      LEFT JOIN assets a ON a.asset_id = i.asset_id
      WHERE i.status IN ('Open', 'Accepted')
      ORDER BY i.created_at DESC
    `);

    return res.json(issues);
  } catch (error) {
    return next(error);
  }
};

const acceptIssue = async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [issues] = await connection.query("SELECT asset_id FROM issues WHERE issue_id = ?", [req.params.id]);
    if (!issues.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Issue not found" });
    }

    const assetId = issues[0].asset_id;
    await connection.query(
      "UPDATE issues SET status = 'Accepted', technician_id = ? WHERE issue_id = ?",
      [req.user.user_id, req.params.id]
    );
    await connection.query("UPDATE assets SET status = 'Under Maintenance' WHERE asset_id = ?", [assetId]);

    await connection.commit();
    return res.json({ message: "Repair accepted" });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
};

const resolveIssue = async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [issues] = await connection.query("SELECT asset_id FROM issues WHERE issue_id = ?", [req.params.id]);
    if (!issues.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Issue not found" });
    }

    const assetId = issues[0].asset_id;
    await connection.query(
      "UPDATE issues SET status = 'Resolved', technician_id = COALESCE(technician_id, ?) WHERE issue_id = ?",
      [req.user.user_id, req.params.id]
    );
    await connection.query("UPDATE assets SET status = 'Working' WHERE asset_id = ?", [assetId]);
    await connection.query(
      "INSERT INTO repair_logs (issue_id, asset_id, technician_id, action, notes) VALUES (?, ?, ?, 'Resolved', ?)",
      [req.params.id, assetId, req.user.user_id, req.body.notes || null]
    );

    await connection.commit();
    return res.json({ message: "Device fixed and repair log created" });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
};

const getRepairLogs = async (req, res, next) => {
  try {
    const [logs] = await pool.query(`
      SELECT rl.*, i.issue_description, a.asset_name, u.name AS technician_name
      FROM repair_logs rl
      JOIN issues i ON i.issue_id = rl.issue_id
      JOIN assets a ON a.asset_id = rl.asset_id
      LEFT JOIN users u ON u.user_id = rl.technician_id
      ORDER BY rl.created_at DESC
    `);

    return res.json(logs);
  } catch (error) {
    return next(error);
  }
};

const getIssueStatusMetrics = async (req, res, next) => {
  try {
    const [statusDistribution] = await pool.query(`
      SELECT status AS name, COUNT(*) AS value 
      FROM issues 
      GROUP BY status
    `);
    return res.json({ statusDistribution });
  } catch (error) {
    return next(error);
  }
};

const getIssueTimelineMetrics = async (req, res, next) => {
  try {
    const [timeline] = await pool.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as date, COUNT(*) as count 
      FROM issues 
      GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d') 
      ORDER BY date ASC 
      LIMIT 14
    `);
    return res.json({ timeline });
  } catch (error) {
    return next(error);
  }
};

const getRecentActivity = async (req, res, next) => {
  try {
    const [recentIssues] = await pool.query(`
      SELECT i.issue_id, i.issue_description, i.status, i.created_at, a.asset_name 
      FROM issues i
      LEFT JOIN assets a ON a.asset_id = i.asset_id
      ORDER BY i.created_at DESC 
      LIMIT 5
    `);
    return res.json({ recentIssues });
  } catch (error) {
    return next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    let query = "";
    let params = [];
    
    if (req.user.role === 'Technician') {
      query = `
        SELECT i.*, a.asset_name 
        FROM issues i
        LEFT JOIN assets a ON a.asset_id = i.asset_id
        WHERE i.technician_id = ? AND i.status = 'Accepted'
        ORDER BY i.updated_at DESC
      `;
      params = [req.user.user_id];
    } else {
      query = `
        SELECT i.*, a.asset_name 
        FROM issues i
        LEFT JOIN assets a ON a.asset_id = i.asset_id
        WHERE i.reported_by = ?
        ORDER BY i.created_at DESC
      `;
      params = [req.user.name];
    }

    const [myRequests] = await pool.query(query, params);
    return res.json(myRequests);
  } catch (error) {
    return next(error);
  }
};

const editRequest = async (req, res, next) => {
  try {
    const { issue_description } = req.body;
    const [issue] = await pool.query("SELECT status, reported_by FROM issues WHERE issue_id = ?", [req.params.id]);

    if (!issue.length) {
      return res.status(404).json({ message: "Issue not found" });
    }

    if (issue[0].status !== 'Open') {
      return res.status(400).json({ message: "Only open requests can be edited." });
    }

    if (issue[0].reported_by !== req.user.name && req.user.role !== 'Admin') {
      return res.status(403).json({ message: "You can only edit your own requests." });
    }

    await pool.query(
      "UPDATE issues SET issue_description = ? WHERE issue_id = ?",
      [issue_description, req.params.id]
    );

    return res.json({ message: "Request updated successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = { reportIssue, getOpenIssues, acceptIssue, resolveIssue, getRepairLogs, getIssueStatusMetrics, getIssueTimelineMetrics, getRecentActivity, getMyRequests, editRequest };
