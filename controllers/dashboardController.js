import Employee from "../models/Employee.js";
import Department from "../models/departmentModel.js";
import Leave from "../models/leaveModel.js";
import Payroll from "../models/payrollModel.js";
import Attendance from "../models/attendanceModel.js";
import Performance from "../models/performanceModel.js";

// =====================================
// GET DASHBOARD STATS
// =====================================

export const getDashboardStats = async (req, res) => {
  try {
    const totalEmployees =
      await Employee.countDocuments();

    const totalDepartments =
      await Department.countDocuments();

    const pendingLeaves =
      await Leave.countDocuments({
        status: "Pending",
      });

    const approvedLeaves =
      await Leave.countDocuments({
        status: "Approved",
      });

    const totalPayroll =
      await Payroll.aggregate([
        {
          $group: {
            _id: null,
            total: {
              $sum: "$salary",
            },
          },
        },
      ]);

    const totalAttendance =
      await Attendance.countDocuments();

    const presentEmployees =
      await Attendance.countDocuments({
        status: "Present",
      });

    const absentEmployees =
      await Attendance.countDocuments({
        status: "Absent",
      });

    const performanceData =
      await Performance.aggregate([
        {
          $group: {
            _id: null,
            averageScore: {
              $avg: "$rating",
            },
          },
        },
      ]);

    res.status(200).json({
      success: true,

      stats: {
        totalEmployees,

        totalDepartments,

        pendingLeaves,

        approvedLeaves,

        totalPayroll:
          totalPayroll[0]?.total || 0,

        totalAttendance,

        presentEmployees,

        absentEmployees,

        averagePerformance:
          performanceData[0]?.averageScore || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// RECENT EMPLOYEES
// Employee → User → Name
// =====================================

// export const getRecentEmployees = async (
//   req,
//   res
// ) => {
//   try {
//     const employees =
//       await Employee.find()
//         .populate({
//           path: "user",
//           select: "name username email",
//         })
//         .sort({
//           createdAt: -1,
//         })
//         .limit(5);

//     res.status(200).json({
//       success: true,
//       employees,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// =====================================
// RECENT EMPLOYEES
// =====================================

export const getRecentEmployees = async (req, res) => {
  try {

    const employees = await Employee.find()

      // Employee → User
      .populate(
        "user",
        "name username email"
      )

      // Employee → Department
      .populate(
        "department",
        "departmentName departmentCode status"
      )

      .sort({
        createdAt: -1
      })

      .limit(5);

    res.status(200).json({
      success: true,
      employees
    });

  } catch (error) {

    console.log(
      "Get Recent Employees Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

// =====================================
// RECENT LEAVES
// Leave → Employee → User → Name
// =====================================

export const getRecentLeaves = async (
  req,
  res
) => {
  try {
    const leaves =
      await Leave.find()
        .populate({
          path: "employee",

          select:
            "employeeId user employmentType shift qualification experience",

          populate: {
            path: "user",
            select: "name username email",
          },
        })
        .populate({
          path: "approvedBy",
          select: "name username email",
        })
        .sort({
          createdAt: -1,
        })
        .limit(5);

    res.status(200).json({
      success: true,
      leaves,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};