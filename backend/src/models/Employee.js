/**
 * Employee Model
 * Stores all employee performance data and analytics metrics
 */
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Employee name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      enum: [
        "Development",
        "Design",
        "Marketing",
        "Sales",
        "HR",
        "Finance",
        "Operations",
        "Management",
      ],
    },
    skills: {
      type: [String],
      required: [true, "At least one skill is required"],
      validate: {
        validator: (v) => v.length > 0,
        message: "At least one skill must be provided",
      },
    },
    performanceScore: {
      type: Number,
      required: [true, "Performance score is required"],
      min: [0, "Performance score cannot be less than 0"],
      max: [100, "Performance score cannot exceed 100"],
    },
    experience: {
      type: Number,
      required: [true, "Years of experience is required"],
      min: [0, "Experience cannot be negative"],
      max: [50, "Experience cannot exceed 50 years"],
    },
    aiRecommendation: {
      type: String,
      default: null,
    },
    aiRecommendationType: {
      type: String,
      enum: ["promotion", "training", "improvement", "excellent", null],
      default: null,
    },
    lastRecommendationDate: {
      type: Date,
      default: null,
    },
    rank: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for search optimization
employeeSchema.index({ department: 1, performanceScore: -1 });
employeeSchema.index({ name: "text", email: "text" });

module.exports = mongoose.model("Employee", employeeSchema);
