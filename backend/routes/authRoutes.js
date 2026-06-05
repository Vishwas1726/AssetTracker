const express = require("express");
const { body } = require("express-validator");
const { register, login } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

const roleValidator = body("role").isIn(["Admin", "Technician", "Faculty"]).withMessage("Invalid role");

router.post(
  "/register",
  protectOptional,
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    roleValidator
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validateRequest,
  login
);

function protectOptional(req, res, next) {
  if (!req.headers.authorization) {
    return next();
  }

  return protect(req, res, next);
}

module.exports = router;
