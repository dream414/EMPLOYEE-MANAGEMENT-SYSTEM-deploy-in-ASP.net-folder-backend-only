import express from "express";

import {
  addDepartment,
  getDepartments,
  getDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controllers/departmentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ========================================
// Admin + HR → Full Department Management
// ========================================

// Add Department
router.post(
  "/add",
  protect,
  authorizeRoles("Admin", "HR"),
  addDepartment
);

// ========================================
// Admin + HR + Employee → View Only
// ========================================

// Get All Departments
router.get(
  "/",
  protect,
  authorizeRoles("Admin", "HR", "Employee"),
  getDepartments
);

// Get Single Department
router.get(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR", "Employee"),
  getDepartment
);

// ========================================
// Admin + HR → Update / Delete
// ========================================

// Update Department
router.put(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  updateDepartment
);

// Delete Department
router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  deleteDepartment
);

export default router;