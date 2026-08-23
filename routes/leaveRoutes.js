import express from "express";

import {
  addLeave,
  getLeaves,
  getLeave,
  updateLeave,
  deleteLeave,
} from "../controllers/leaveController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";


// =========================================
// Router
// =========================================

const router = express.Router();


// =========================================
// Leave Routes
// =========================================


// Add Leave
router.post(
  "/add",
    protect,
  authorizeRoles("Employee"),
  addLeave
);


// Get All Leaves
router.get(
  "/",
    protect,
  authorizeRoles(
    "Admin",
    "HR",
    "Employee"
  ),
  getLeaves
);


// Get Single Leave
router.get(
  "/:id",
    protect,
  authorizeRoles(
    "Admin",
    "HR",
    "Employee"
  ),
  getLeave
);


// Update Leave
router.put(
  "/:id",
    protect,
  authorizeRoles(
    "Admin",
    "HR",
    "Employee"
  ),
  updateLeave
);


// Delete Leave
router.delete(
  "/:id",
    protect,
  authorizeRoles(
    "Admin",
    "HR" ,
    "Employee"
  ),
  deleteLeave
);


export default router;