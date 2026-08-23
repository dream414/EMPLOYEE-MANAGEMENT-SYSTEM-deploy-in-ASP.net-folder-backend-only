import express from "express";

import {
    getDashboardStats,
    getRecentEmployees,
    getRecentLeaves
} from "../controllers/dashboardController.js";


const router = express.Router();



// =====================================
// Dashboard Statistics
// =====================================

router.get(
    "/stats",
    getDashboardStats
);



// =====================================
// Recent Employees
// =====================================

router.get(
    "/employees",
    getRecentEmployees
);



// =====================================
// Recent Leaves
// =====================================

router.get(
    "/leaves",
    getRecentLeaves
);



export default router;