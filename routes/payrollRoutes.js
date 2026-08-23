import express from "express";

import {
    addSalary,
    getAllSalaries,
    getSingleSalary,
    updateSalary,
    deleteSalary,
    payrollStatistics,
    getMySalary,
} from "../controllers/payrollController.js";

import {
    protect,
    authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =========================================
// Payroll Dashboard Statistics
// =========================================

router.get(
    "/dashboard",
    protect,
    authorizeRoles(
        "Admin",
        "HR"
    ),
    payrollStatistics
);

// =========================================
// Add Salary
// =========================================

router.post(
    "/add",
    protect,
    authorizeRoles(
        "Admin",
        "HR"
    ),
    addSalary
);

// =========================================
// Get All Salaries
// =========================================

router.get(
    "/",
    protect,
    authorizeRoles(
        "Admin",
        "HR"
    ),
    getAllSalaries
);

// =========================================
// Get My Salary
// IMPORTANT: This MUST come before /:id
// =========================================

router.get(
    "/my-salary",
    protect,
    authorizeRoles("Employee"),
    getMySalary
);

// =========================================
// Get Single Salary
// =========================================

router.get(
    "/:id",
    protect,
    authorizeRoles(
        "Admin",
        "HR",
        "Employee"
    ),
    getSingleSalary
);

// =========================================
// Update Salary
// =========================================

router.put(
    "/:id",
    protect,
    authorizeRoles(
        "Admin",
        "HR"
    ),
    updateSalary
);

// =========================================
// Delete Salary
// =========================================

router.delete(
    "/:id",
    protect,
    authorizeRoles("Admin"),
    deleteSalary
);

export default router;

