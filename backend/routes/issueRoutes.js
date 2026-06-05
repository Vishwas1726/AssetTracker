const express = require("express");
const { body } = require("express-validator");
const {
  reportIssue,
  getOpenIssues,
  acceptIssue,
  resolveIssue,
  getRepairLogs,
  getIssueStatusMetrics,
  getIssueTimelineMetrics,
  getRecentActivity,
  getMyRequests,
  editRequest
} = require("../controllers/issueController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/",
  protect,
  authorize("Faculty", "Admin"),
  [
    body("asset_id").trim().notEmpty().withMessage("Asset ID is required"),
    body("issue_description").trim().notEmpty().withMessage("Issue description is required"),
    body("lab_location").trim().notEmpty().withMessage("Lab location is required"),
    body("reported_by").trim().notEmpty().withMessage("Reported by is required")
  ],
  validateRequest,
  reportIssue
);

router.get("/my-requests", protect, getMyRequests);
router.put("/:id/edit", protect, body("issue_description").trim().notEmpty().withMessage("Description is required"), validateRequest, editRequest);

router.get("/open", protect, authorize("Technician", "Admin"), getOpenIssues);
router.get("/status-metrics", protect, authorize("Admin"), getIssueStatusMetrics);
router.get("/timeline-metrics", protect, authorize("Admin"), getIssueTimelineMetrics);
router.get("/recent-activity", protect, authorize("Admin"), getRecentActivity);
router.get("/repair-logs", protect, authorize("Technician", "Admin"), getRepairLogs);
router.put("/:id/accept", protect, authorize("Technician"), acceptIssue);
router.put("/:id/resolve", protect, authorize("Technician"), body("notes").optional().trim(), validateRequest, resolveIssue);

module.exports = router;
