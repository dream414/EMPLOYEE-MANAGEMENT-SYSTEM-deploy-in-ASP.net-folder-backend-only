import express from "express";

import {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/authController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";


const router = express.Router();


// ========================================
// Public Routes
// ========================================

// Register
router.post(
  "/register",
  register
);


// Login
router.post(
  "/login",
  login
);



// ========================================
// Protected Routes
// ========================================


// Logout
router.post(
  "/logout",
  protect,
  logout
);


// Get Profile
router.get(
  "/profile",
  protect,
  getProfile
);


// Update Profile
router.put(
  "/profile",
  protect,
  updateProfile
);


// Change Password
router.put(
  "/change-password",
  protect,
  changePassword
);



export default router;