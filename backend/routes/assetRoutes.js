const express = require("express");
const { body, query } = require("express-validator");
const {
  getAssets,
  getAssetMetrics,
  getAssetChartMetrics,
  createAsset,
  updateAsset,
  deleteAsset
} = require("../controllers/assetController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

const createAssetValidation = [
  body("asset_id").trim().notEmpty().withMessage("Asset ID is required"),
  body("asset_name").trim().notEmpty().withMessage("Asset name is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("lab_location").trim().notEmpty().withMessage("Lab location is required"),
  body("status").isIn(["Working", "Damaged", "Under Maintenance"]).withMessage("Invalid status")
];

const updateAssetValidation = createAssetValidation.slice(1);

router.get(
  "/",
  [
    query("status").optional().isIn(["Working", "Damaged", "Under Maintenance"]).withMessage("Invalid status"),
    query("search").optional().trim()
  ],
  validateRequest,
  getAssets
);

router.get("/metrics", getAssetMetrics);
router.get("/chart-metrics", protect, authorize("Admin"), getAssetChartMetrics);
router.post("/", protect, authorize("Admin"), createAssetValidation, validateRequest, createAsset);
router.put("/:id", protect, authorize("Admin"), updateAssetValidation, validateRequest, updateAsset);
router.delete("/:id", protect, authorize("Admin"), deleteAsset);

module.exports = router;
