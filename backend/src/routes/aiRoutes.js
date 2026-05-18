/**
 * AI Routes
 * POST /api/ai/recommend      - Get AI recommendation for one employee
 * POST /api/ai/recommend-all  - Get AI recommendations for all employees
 */
const express = require("express");
const { body } = require("express-validator");
const { getRecommendation, getRecommendationAll } = require("../controllers/aiController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All AI routes are protected
router.use(protect);

router.post(
  "/recommend",
  [body("employeeId").notEmpty().withMessage("Employee ID is required")],
  getRecommendation
);

router.post("/recommend-all", getRecommendationAll);

module.exports = router;
