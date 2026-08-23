import express from "express";

import {
    createAnnouncement,
    getAllAnnouncements,
    getAnnouncement,
    getEmployeeAnnouncements,
    updateAnnouncement,
    deleteAnnouncement,
} from "../controllers/announcementController.js";

import {
    protect,
    authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();


// =====================================================
// Create Announcement
// Admin / HR
// =====================================================

router.post(
    "/create",
    protect,
    authorizeRoles("Admin", "HR"),
    createAnnouncement
);


// =====================================================
// Get All Announcements
// Admin / HR
// =====================================================

router.get(
    "/",
    protect,
    authorizeRoles("Admin", "HR"),
    getAllAnnouncements
);


// =====================================================
// Get Employee Announcements
// IMPORTANT: Keep BEFORE /:id
// Employee / Admin / HR
// =====================================================

router.get(
    "/employee/list",
    protect,
    getEmployeeAnnouncements
);


// =====================================================
// Get Single Announcement
// Admin / HR
// =====================================================

router.get(
    "/:id",
    protect,
    authorizeRoles("Admin", "HR"),
    getAnnouncement
);


// =====================================================
// Update Announcement
// Admin / HR
// =====================================================

router.put(
    "/:id",
    protect,
    authorizeRoles("Admin", "HR"),
    updateAnnouncement
);


// =====================================================
// Delete Announcement
// Admin / HR
// =====================================================

router.delete(
    "/:id",
    protect,
    authorizeRoles("Admin", "HR"),
    deleteAnnouncement
);


// =====================================================
// Export Router
// =====================================================

export default router;