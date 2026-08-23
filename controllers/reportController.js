import Employee from "../models/Employee.js";
import Attendance from "../models/attendanceModel.js";
import Leave from "../models/leaveModel.js";
import Payroll from "../models/payrollModel.js";
import Performance from "../models/performanceModel.js";

// ===============================
// Get Employee Report
// ===============================

const getEmployeeReport = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate("user", "name username email role")
      .lean();

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (error) {
    console.log("Get Employee Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get Attendance Report
// ===============================

const getAttendanceReport = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate({
        path: "employee",
        select:
          "employeeId employmentType experience shift qualification user",
        populate: {
          path: "user",
          select: "name username email role",
        },
      })
      .sort({ date: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    console.log("Get Attendance Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get Leave Report
// ===============================

const getLeaveReport = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate({
        path: "employee",
        select:
          "employeeId employmentType experience shift qualification user",
        populate: {
          path: "user",
          select: "name username email role",
        },
      })
      .populate({
        path: "approvedBy",
        select: "name username email role",
      })
      .sort({ createdAt: -1 })
      .lean();

    console.log(
      "LEAVE REPORT DATA:",
      JSON.stringify(leaves, null, 2)
    );

    return res.status(200).json({
      success: true,
      leaves,
    });
  } catch (error) {
    console.log("Get Leave Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get Payroll Report
// ===============================

const getPayrollReport = async (req, res) => {
  try {
    const payroll = await Payroll.find()
      .populate({
        path: "employee",
        select:
          "employeeId employmentType shift experience qualification user",
        populate: {
          path: "user",
          select: "name username email role",
        },
      })
      .populate("department", "name")
      .populate("createdBy", "name username email")
      .sort({
        salaryYear: -1,
        salaryMonth: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      payroll,
    });
  } catch (error) {
    console.log("Get Payroll Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get Performance Report
// ===============================

const getPerformanceReport = async (req, res) => {
  try {
    const performance = await Performance.find()
      .populate({
        path: "employee",
        select:
          "employeeId employmentType shift experience qualification user",
        populate: {
          path: "user",
          select: "name username email role",
        },
      })
      .populate("department", "name")
      .populate("reviewer", "name username email")
      .sort({ reviewDate: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      performance,
    });
  } catch (error) {
    console.log("Get Performance Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get Reports Statistics
// ===============================

const getReportsStatistics = async (req, res) => {
  try {
    const totalEmployees =
      await Employee.countDocuments();

    const totalAttendance =
      await Attendance.countDocuments();

    const totalLeaves =
      await Leave.countDocuments();

    const totalPayroll =
      await Payroll.countDocuments();

    const totalPerformance =
      await Performance.countDocuments();

    return res.status(200).json({
      success: true,

      statistics: {
        totalEmployees,
        totalAttendance,
        totalLeaves,
        totalPayroll,
        totalPerformance,
      },
    });
  } catch (error) {
    console.log(
      "Get Reports Statistics Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Exports
// ===============================

export {
  getEmployeeReport,
  getAttendanceReport,
  getLeaveReport,
  getPayrollReport,
  getPerformanceReport,
  getReportsStatistics,
};

