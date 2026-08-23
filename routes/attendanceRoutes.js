import express from "express";

import {
  addAttendance,
  getAllAttendance,
  getSingleAttendance,
  getEmployeeAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceStatistics,
  getMyAttendance,
} from "../controllers/attendanceController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";


const router = express.Router();


// ========================================
// Add Attendance
// HR only
// ========================================

router.post(
  "/addattendance",
  protect,
  authorizeRoles("HR"),
  addAttendance
);


// ========================================
// Get All Attendance
// HR only
// ========================================

router.get(
  "/getallattendance",
  protect,
  authorizeRoles("HR"),
  getAllAttendance
);


// ========================================
// Get Single Attendance
// HR only
// ========================================

router.get(
  "/getoneattendance/:id",
  protect,
  authorizeRoles("HR"),
  getSingleAttendance
);


// ========================================
// Get Employee Attendance
// HR only
// ========================================

router.get(
  "/employee/:employeeId",
  protect,
  authorizeRoles("HR"),
  getEmployeeAttendance
);


// ========================================
// Update Attendance
// HR only
// ========================================

router.put(
  "/updateattendance/:id",
  protect,
  authorizeRoles("HR"),
  updateAttendance
);


// ========================================
// Delete Attendance
// HR only
// ========================================

router.delete(
  "/deleteattendance/:id",
  protect,
  authorizeRoles("HR"),
  deleteAttendance
);


// ========================================
// Attendance Statistics
// HR only
// ========================================

router.get(
  "/statistics",
  protect,
  authorizeRoles("HR"),
  getAttendanceStatistics
);


// ========================================
// My Attendance
// Employee only
// ========================================

router.get(
  "/my-attendance",
  protect,
  authorizeRoles("Employee"),
  getMyAttendance
);


export default router;