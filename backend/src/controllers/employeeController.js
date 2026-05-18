/**
 * Employee Controller
 * Full CRUD operations for employee management
 */
const { validationResult } = require("express-validator");
const Employee = require("../models/Employee");

/**
 * @route   POST /api/employees
 * @desc    Add a new employee
 * @access  Private
 */
const addEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { name, email, department, skills, performanceScore, experience } =
      req.body;

    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Employee with this email already exists.",
      });
    }

    const employee = await Employee.create({
      name,
      email,
      department,
      skills,
      performanceScore,
      experience,
    });

    // Recalculate rankings after adding
    await recalculateRankings();

    const updatedEmployee = await Employee.findById(employee._id);

    res.status(201).json({
      success: true,
      message: "Employee added successfully!",
      employee: updatedEmployee,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/employees
 * @desc    Get all employees with optional sorting
 * @access  Private
 */
const getAllEmployees = async (req, res, next) => {
  try {
    const { sort = "-performanceScore", page = 1, limit = 50 } = req.query;

    const employees = await Employee.find()
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Employee.countDocuments();

    res.json({
      success: true,
      total,
      page: parseInt(page),
      employees,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/employees/search
 * @desc    Search employees by department, name, or skill
 * @access  Private
 */
const searchEmployees = async (req, res, next) => {
  try {
    const { department, name, skill, minScore, maxScore } = req.query;
    const filter = {};

    if (department) filter.department = department;
    if (name) filter.name = { $regex: name, $options: "i" };
    if (skill) filter.skills = { $in: [new RegExp(skill, "i")] };
    if (minScore || maxScore) {
      filter.performanceScore = {};
      if (minScore) filter.performanceScore.$gte = parseInt(minScore);
      if (maxScore) filter.performanceScore.$lte = parseInt(maxScore);
    }

    const employees = await Employee.find(filter).sort("-performanceScore");

    res.json({
      success: true,
      total: employees.length,
      employees,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/employees/:id
 * @desc    Get single employee by ID
 * @access  Private
 */
const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }
    res.json({ success: true, employee });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/employees/:id
 * @desc    Update employee details
 * @access  Private
 */
const updateEmployee = async (req, res, next) => {
  try {
    const { name, email, department, skills, performanceScore, experience } =
      req.body;

    // Check if email already used by another employee
    if (email) {
      const existingEmployee = await Employee.findOne({
        email,
        _id: { $ne: req.params.id },
      });
      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: "Email already in use by another employee.",
        });
      }
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, email, department, skills, performanceScore, experience },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    // Recalculate rankings after update
    await recalculateRankings();

    res.json({
      success: true,
      message: "Employee updated successfully!",
      employee,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/employees/:id
 * @desc    Delete an employee
 * @access  Private
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    // Recalculate rankings after deletion
    await recalculateRankings();

    res.json({
      success: true,
      message: "Employee removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/employees/analytics/stats
 * @desc    Get overall analytics and department stats
 * @access  Private
 */
const getAnalytics = async (req, res, next) => {
  try {
    const [totalEmployees, avgScore, departmentStats, topPerformers] =
      await Promise.all([
        Employee.countDocuments(),
        Employee.aggregate([
          { $group: { _id: null, avg: { $avg: "$performanceScore" } } },
        ]),
        Employee.aggregate([
          {
            $group: {
              _id: "$department",
              count: { $sum: 1 },
              avgScore: { $avg: "$performanceScore" },
              avgExperience: { $avg: "$experience" },
            },
          },
          { $sort: { avgScore: -1 } },
        ]),
        Employee.find().sort("-performanceScore").limit(5),
      ]);

    res.json({
      success: true,
      analytics: {
        totalEmployees,
        averageScore: avgScore[0]?.avg?.toFixed(1) || 0,
        departmentStats,
        topPerformers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Helper: Recalculate all employee rankings based on performance score
const recalculateRankings = async () => {
  const employees = await Employee.find().sort("-performanceScore");
  const bulkOps = employees.map((emp, index) => ({
    updateOne: {
      filter: { _id: emp._id },
      update: { $set: { rank: index + 1 } },
    },
  }));
  if (bulkOps.length > 0) await Employee.bulkWrite(bulkOps);
};

module.exports = {
  addEmployee,
  getAllEmployees,
  searchEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getAnalytics,
};
