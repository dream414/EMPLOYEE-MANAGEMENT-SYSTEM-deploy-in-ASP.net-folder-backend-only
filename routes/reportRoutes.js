import express from "express";

import {

  getEmployeeReport,
  getAttendanceReport,
  getLeaveReport,
  getPayrollReport,
  getPerformanceReport,
  getReportsStatistics

} from "../controllers/reportController.js";



const router = express.Router();




// Employee Report

router.get(

  "/employee",

  getEmployeeReport

);




// Attendance Report

router.get(

  "/attendance",

  getAttendanceReport

);




// Leave Report

router.get(

  "/leave",

  getLeaveReport

);




// Payroll Report

router.get(

  "/payroll",

  getPayrollReport

);




// Performance Report

router.get(

  "/performance",

  getPerformanceReport

);




// Statistics

router.get(

  "/statistics",

  getReportsStatistics

);



export default router;