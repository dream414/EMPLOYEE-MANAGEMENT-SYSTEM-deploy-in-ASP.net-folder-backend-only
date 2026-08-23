import express from "express";

import {

    addPerformance,

    getAllPerformance,

    getEmployeePerformance,

    getSinglePerformance,

    getMyPerformance,

    updatePerformance,

    deletePerformance,

    getPerformanceStatistics,

    getMyPerformanceStatistics,

} from "../controllers/performanceController.js";

import {

    protect,

} from "../middleware/authMiddleware.js";



const router = express.Router();



// =====================================================
// PERFORMANCE ROUTES
// =====================================================



// =====================================================
// ADMIN / HR
// Add Performance
// =====================================================

router.post(

    "/add",

    protect,

    addPerformance

);



// =====================================================
// ADMIN / HR
// Get All Performances
// =====================================================

router.get(

    "/all",

    protect,

    getAllPerformance

);



// =====================================================
// ADMIN / HR
// Get Specific Employee Performance
// =====================================================

router.get(

    "/employee/:employeeId",

    protect,

    getEmployeePerformance

);



// =====================================================
// ADMIN / HR
// Get Single Performance
// =====================================================

router.get(

    "/view/:id",

    protect,

    getSinglePerformance

);



// =====================================================
// EMPLOYEE
// Get Logged-in Employee's Own Performance
// =====================================================

router.get(

    "/my-performance",

    protect,

    getMyPerformance

);



// =====================================================
// EMPLOYEE
// Get Logged-in Employee's Performance Statistics
// =====================================================

router.get(

    "/my-performance/statistics",

    protect,

    getMyPerformanceStatistics

);



// =====================================================
// ADMIN / HR
// Update Performance
// =====================================================

router.put(

    "/update/:id",

    protect,

    updatePerformance

);



// =====================================================
// ADMIN / HR
// Delete Performance
// =====================================================

router.delete(

    "/delete/:id",

    protect,

    deletePerformance

);



// =====================================================
// ADMIN / HR
// Get Overall Performance Statistics
// =====================================================

router.get(

    "/statistics",

    protect,

    getPerformanceStatistics

);



export default router;

