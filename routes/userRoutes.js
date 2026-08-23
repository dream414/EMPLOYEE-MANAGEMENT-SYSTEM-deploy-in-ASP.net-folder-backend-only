import express from "express";

import {
  getAllUsers,
  getSingleUser,
  updateUser,
  deleteUser,
  changeUserStatus,
  changeUserRole,
} from "../controllers/userController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get All Users
router.get(
  "/",
  protect,
  authorizeRoles("Admin", "HR"),
  getAllUsers
);

// Get Single User
router.get(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  getSingleUser
);

// باقی operations صرف Admin کے لیے
router.put(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  updateUser
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  deleteUser
);

router.patch(
  "/status/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  changeUserStatus
);

router.patch(
  "/role/:id",
  protect,
  authorizeRoles("Admin", "HR"),
  changeUserRole
);

export default router;