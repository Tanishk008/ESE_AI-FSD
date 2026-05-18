/**
 * AI Controller
 * Integrates OpenRouter API for employee performance recommendations
 */
const axios = require("axios");
const Employee = require("../models/Employee");

/**
 * @route   POST /api/ai/recommend
 * @desc    Generate AI recommendation for a single employee
 * @access  Private
 */
const getRecommendation = async (req, res, next) => {
  try {
    const { employeeId } = req.body;

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    const prompt = buildPrompt(employee);
    const aiResponse = await callOpenRouter(prompt);

    // Parse AI response to determine recommendation type
    const recType = parseRecommendationType(
      aiResponse,
      employee.performanceScore
    );

    // Save recommendation to employee record
    employee.aiRecommendation = aiResponse;
    employee.aiRecommendationType = recType;
    employee.lastRecommendationDate = new Date();
    await employee.save();

    res.json({
      success: true,
      message: "AI recommendation generated successfully!",
      employee: {
        _id: employee._id,
        name: employee.name,
        aiRecommendation: aiResponse,
        aiRecommendationType: recType,
        lastRecommendationDate: employee.lastRecommendationDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/ai/recommend-all
 * @desc    Generate AI recommendations for all employees and rank them
 * @access  Private
 */
const getRecommendationAll = async (req, res, next) => {
  try {
    const employees = await Employee.find().sort("-performanceScore");

    if (employees.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No employees found to analyze.",
      });
    }

    // Build batch prompt for ranking and recommendations
    const batchPrompt = buildBatchPrompt(employees);
    const aiResponse = await callOpenRouter(batchPrompt);

    // Update all employees with their rank and collective AI feedback
    const bulkOps = employees.map((emp, index) => ({
      updateOne: {
        filter: { _id: emp._id },
        update: {
          $set: {
            rank: index + 1,
            aiRecommendation: `Ranked #${index + 1} overall. ${aiResponse}`,
            aiRecommendationType: parseRecommendationType(
              aiResponse,
              emp.performanceScore
            ),
            lastRecommendationDate: new Date(),
          },
        },
      },
    }));

    await Employee.bulkWrite(bulkOps);
    const updatedEmployees = await Employee.find().sort("rank");

    res.json({
      success: true,
      message: "AI ranking and recommendations generated for all employees!",
      summary: aiResponse,
      employees: updatedEmployees,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calls OpenRouter API with a given prompt
 */
const callOpenRouter = async (prompt) => {
  const response = await axios.post(
    `${process.env.OPENROUTER_BASE_URL}/chat/completions`,
    {
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are an expert HR analytics AI specializing in employee performance evaluation. Provide concise, actionable, and professional recommendations based on the data provided. Keep responses under 200 words per employee.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 500,
      temperature: 0.7,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": process.env.FRONTEND_URL || "http://localhost:5173",
        "X-Title": "Employee Performance Analytics System",
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.choices[0].message.content.trim();
};

/**
 * Build AI prompt for a single employee
 */
const buildPrompt = (employee) => {
  return `Analyze the following employee and provide a specific recommendation:

Employee: ${employee.name}
Department: ${employee.department}
Skills: ${employee.skills.join(", ")}
Performance Score: ${employee.performanceScore}/100
Years of Experience: ${employee.experience}

Please provide:
1. A clear recommendation (Promotion / Training / Improvement needed / Excellent performance)
2. Specific reasoning based on their score and experience
3. Actionable next steps for their career development
4. Any skill gaps to address

Be specific, professional, and encouraging.`;
};

/**
 * Build AI prompt for batch ranking of all employees
 */
const buildBatchPrompt = (employees) => {
  const employeeList = employees
    .map(
      (e, i) =>
        `${i + 1}. ${e.name} | ${e.department} | Score: ${e.performanceScore}/100 | Exp: ${e.experience}yrs | Skills: ${e.skills.join(", ")}`
    )
    .join("\n");

  return `Analyze all employees below and provide:
1. Overall team performance summary
2. Top 3 recommended for promotion
3. Employees who need immediate training
4. General skill gaps across the team
5. Recommendations for team improvement

Employee List:
${employeeList}

Provide a structured, professional HR report.`;
};

/**
 * Determine recommendation type based on AI response text and score
 */
const parseRecommendationType = (text, score) => {
  const lower = text.toLowerCase();
  if (lower.includes("promotion") || score >= 85) return "promotion";
  if (lower.includes("training") || (score >= 60 && score < 85))
    return "training";
  if (lower.includes("improvement") || score < 60) return "improvement";
  if (lower.includes("excellent") || score >= 90) return "excellent";
  return "training";
};

module.exports = { getRecommendation, getRecommendationAll };
