/**
 * Employee Routes
 * POST   /api/employees              - Add employee
 * GET    /api/employees              - Get all employees
 * GET    /api/employees/search       - Search employees
 * GET    /api/employees/analytics/stats - Get analytics
 * GET    /api/employees/:id          - Get employee by ID
 * PUT    /api/employees/:id          - Update employee
 * DELETE /api/employees/:id          - Delete employee
 */
const express = require("express");
const { body } = require("express-validator");
const {
  addEmployee,
  getAllEmployees,
  searchEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getAnalytics,
} = require("../controllers/employeeController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Apply authentication to all employee routes
router.use(protect);

// Validation rules for employee
const employeeValidation = [
  body("name")
    .trim()
    .notEmpty().withMessage("Employee name is required")
    .isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
  body("email")
    .trim()
    .isEmail().withMessage("Please enter a valid email"),
  body("department")
    .notEmpty().withMessage("Department is required")
    .isIn(["Development", "Design", "Marketing", "Sales", "HR", "Finance", "Operations", "Management"])
    .withMessage("Invalid department"),
  body("skills")
    .isArray({ min: 1 }).withMessage("At least one skill is required"),
  body("performanceScore")
    .isFloat({ min: 0, max: 100 }).withMessage("Performance score must be between 0 and 100"),
  body("experience")
    .isFloat({ min: 0, max: 50 }).withMessage("Experience must be between 0 and 50 years"),
];

router.get("/analytics/stats", getAnalytics);
router.get("/search", searchEmployees);
router.get("/", getAllEmployees);
router.post("/", employeeValidation, addEmployee);
router.get("/:id", getEmployeeById);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

module.exports = router;
