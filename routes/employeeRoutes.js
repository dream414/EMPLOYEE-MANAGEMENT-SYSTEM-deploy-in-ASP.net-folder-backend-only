import express from "express";

import {
  addEmployee,
  getAllEmployees,
  getSingleEmployee,
  getMyEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();


// ========================================
// Employee Management Routes
// ========================================


// ========================================
// Add Employee
// POST /api/employee
// ========================================

router.post(
  "/",
  protect,
  authorizeRoles("Admin", "HR"),
  addEmployee
);


// ========================================
// Get All Employees
// GET /api/employee
// ========================================

router.get(
  "/",
  protect,
  authorizeRoles("Admin", "HR"),
  getAllEmployees
);


// ========================================
// Get My Employee Profile
// Employee Dashboard
// GET /api/employee/me
// ========================================

router.get(
  "/me",
  protect,
  authorizeRoles("Employee"),
  getMyEmployee
);


// ========================================
// Get Single Employee
// GET /api/employee/:id
// ========================================

router.get(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  getSingleEmployee
);


// ========================================
// Update Employee
// PUT /api/employee/:id
// ========================================

router.put(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  updateEmployee
);


// ========================================
// Delete Employee
// DELETE /api/employee/:id
// ========================================

router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  deleteEmployee
);


export default router;