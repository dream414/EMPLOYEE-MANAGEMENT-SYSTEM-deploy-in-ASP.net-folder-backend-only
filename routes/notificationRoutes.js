import express from "express";

import {
  sendNotification,
  getAllNotifications,
  getEmployeeNotifications,
  deleteNotification,
} from "../controllers/notificationController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =========================================
// Admin / HR
// =========================================

// Send Notification

router.post(
  "/send",
  protect,
  authorizeRoles(
    "Admin",
    "HR"
  ),
  sendNotification
);

// =========================================
// Get All Notifications
// =========================================

router.get(
  "/",
  protect,
  authorizeRoles(
    "Admin",
    "HR"
  ),
  getAllNotifications
);

// =========================================
// Employee
// =========================================

// Get Logged-in Employee Notifications

router.get(
  "/employee",
  protect,
  getEmployeeNotifications
);

// =========================================
// Delete Notification
// =========================================

router.delete(
  "/:id",
  protect,
  authorizeRoles(
    "Admin",
    "HR"
  ),
  deleteNotification
);

export default router;