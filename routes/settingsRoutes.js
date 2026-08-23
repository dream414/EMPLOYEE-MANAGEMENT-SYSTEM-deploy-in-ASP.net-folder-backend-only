import express from "express";

import {
  getSettings,
  updateProfileSettings,
  updateSecuritySettings,
  updateSystemSettings,
  updateNotificationSettings,
} from "../controllers/settingsController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================================
// GET SETTINGS
// GET /api/settings
// =====================================================

router.get(
  "/",
  protect,
  getSettings
);

// =====================================================
// UPDATE PROFILE SETTINGS
// PUT /api/settings/profile
// =====================================================

router.put(
  "/profile",
  protect,
  updateProfileSettings
);

// =====================================================
// UPDATE SECURITY SETTINGS
// PUT /api/settings/security
// =====================================================

router.put(
  "/security",
  protect,
  updateSecuritySettings
);

// =====================================================
// UPDATE SYSTEM SETTINGS
// PUT /api/settings/system
// =====================================================

router.put(
  "/system",
  protect,
  updateSystemSettings
);

// =====================================================
// UPDATE NOTIFICATION SETTINGS
// PUT /api/settings/notification
// =====================================================

router.put(
  "/notification",
  protect,
  updateNotificationSettings
);

export default router;