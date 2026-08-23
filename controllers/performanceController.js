import Performance from "../models/performanceModel.js";

import Employee from "../models/Employee.js";

import Department from "../models/departmentModel.js";



// =====================================================
// ADD PERFORMANCE
// Admin / HR
// =====================================================

export const addPerformance = async (req, res) => {

    try {

        const {
            employee,
            department,
            reviewPeriod,
            reviewDate,
            rating,
            strengths,
            weaknesses,
            goals,
            remarks,
            status,
        } = req.body;



        // =============================================
        // Required Fields
        // =============================================

        if (
            !employee ||
            !department ||
            !reviewPeriod ||
            !reviewDate ||
            rating === undefined ||
            rating === null
        ) {

            return res.status(400).json({

                success: false,

                message: "Please fill all required fields.",

            });

        }



        // =============================================
        // Validate Rating
        // =============================================

        if (Number(rating) < 1 || Number(rating) > 10) {

            return res.status(400).json({

                success: false,

                message: "Rating must be between 1 and 10.",

            });

        }



        // =============================================
        // Check Employee
        // =============================================

        const employeeExists =
            await Employee.findById(employee);



        if (!employeeExists) {

            return res.status(404).json({

                success: false,

                message: "Employee not found.",

            });

        }



        // =============================================
        // Check Department
        // =============================================

        const departmentExists =
            await Department.findById(department);



        if (!departmentExists) {

            return res.status(404).json({

                success: false,

                message: "Department not found.",

            });

        }



        // =============================================
        // Create Performance
        // =============================================

        const performance =
            await Performance.create({

                employee,

                department,

                reviewPeriod,

                reviewDate,

                reviewer: req.user._id,

                rating: Number(rating),

                strengths,

                weaknesses,

                goals,

                remarks,

                status: status || "Pending",

            });



        return res.status(201).json({

            success: true,

            message: "Performance added successfully.",

            performance,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// GET ALL PERFORMANCE
// Admin / HR
// =====================================================

export const getAllPerformance = async (req, res) => {

    try {

        const search =
            req.query.search || "";



        const page =
            Number(req.query.page) || 1;



        const limit =
            Number(req.query.limit) || 10;



        const skip =
            (page - 1) * limit;



        const query = {};



        // =============================================
        // Search by Review Period
        // =============================================

        if (search) {

            query.reviewPeriod = {

                $regex: search,

                $options: "i",

            };

        }



        // =============================================
        // Get Performances
        // =============================================

        const performances =

            await Performance.find(query)

                .populate(

                    {

                        path: "employee",

                        select: "employeeId fullName user",

                        populate: {

                            path: "user",

                            select: "name username email",

                        },

                    }

                )

                .populate(

                    "department",

                    "departmentName"

                )

                .populate(

                    "reviewer",

                    "name username email"

                )

                .sort({

                    createdAt: -1,

                })

                .skip(skip)

                .limit(limit);



        const total =

            await Performance.countDocuments(query);



        return res.status(200).json({

            success: true,

            performances,

            currentPage: page,

            totalPages: Math.ceil(

                total / limit

            ),

            totalPerformance: total,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// GET SINGLE PERFORMANCE
// Admin / HR
// =====================================================

export const getSinglePerformance = async (req, res) => {

    try {

        const performance =

            await Performance.findById(

                req.params.id

            )

                .populate(

                    {

                        path: "employee",

                        select: "employeeId fullName user",

                        populate: {

                            path: "user",

                            select: "name username email",

                        },

                    }

                )

                .populate(

                    "department",

                    "departmentName"

                )

                .populate(

                    "reviewer",

                    "name username email"

                );



        if (!performance) {

            return res.status(404).json({

                success: false,

                message: "Performance record not found.",

            });

        }



        return res.status(200).json({

            success: true,

            performance,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// GET EMPLOYEE PERFORMANCE
// Admin / HR
// Get performance of a specific employee
// =====================================================

export const getEmployeePerformance = async (req, res) => {

    try {

        const employeeId =
            req.params.employeeId;



        // =============================================
        // Check Employee
        // =============================================

        const employee =

            await Employee.findById(

                employeeId

            )

                .populate(

                    "user",

                    "name username email"

                );



        if (!employee) {

            return res.status(404).json({

                success: false,

                message: "Employee not found.",

            });

        }



        // =============================================
        // Get Employee Performances
        // =============================================

        const performances =

            await Performance.find({

                employee: employeeId,

            })

                .populate(

                    {

                        path: "employee",

                        select: "employeeId fullName user",

                        populate: {

                            path: "user",

                            select: "name username email",

                        },

                    }

                )

                .populate(

                    "department",

                    "departmentName"

                )

                .populate(

                    "reviewer",

                    "name username email"

                )

                .sort({

                    reviewDate: -1,

                });



        return res.status(200).json({

            success: true,

            employee,

            performances,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// GET MY PERFORMANCE
// Employee Only
// =====================================================

export const getMyPerformance = async (req, res) => {

    try {

        // =============================================
        // Logged-in User
        // =============================================

        const userId =
            req.user._id;



        // =============================================
        // Find Employee Linked With User
        // =============================================

        const employee =

            await Employee.findOne({

                user: userId,

            })

                .populate(

                    "user",

                    "name username email"

                );



        if (!employee) {

            return res.status(404).json({

                success: false,

                message: "Employee profile not found.",

            });

        }



        // =============================================
        // Find Only This Employee's Performance
        // =============================================

        const performances =

            await Performance.find({

                employee: employee._id,

            })

                .populate(

                    {

                        path: "employee",

                        select: "employeeId fullName user",

                        populate: {

                            path: "user",

                            select: "name username email",

                        },

                    }

                )

                .populate(

                    "department",

                    "departmentName"

                )

                .populate(

                    "reviewer",

                    "name username email",

                )

                .sort({

                    reviewDate: -1,

                });



        // =============================================
        // Statistics
        // =============================================

        const totalPerformance =
            performances.length;



        const completedReviews =
            performances.filter(

                (item) =>

                    item.status === "Completed"

            ).length;



        const pendingReviews =
            performances.filter(

                (item) =>

                    item.status === "Pending"

            ).length;



        // =============================================
        // Average Rating
        // =============================================

        let averageRating = 0;



        if (performances.length > 0) {

            const totalRating =

                performances.reduce(

                    (sum, item) =>

                        sum + Number(item.rating || 0),

                    0

                );



            averageRating =

                Number(

                    (

                        totalRating /

                        performances.length

                    ).toFixed(2)

                );

        }



        // =============================================
        // Performance Level
        // Rating is 1 - 10
        // =============================================

        let performanceLevel =
            "Needs Improvement";



        if (averageRating >= 9) {

            performanceLevel = "Excellent";

        }

        else if (averageRating >= 7) {

            performanceLevel = "Good";

        }

        else if (averageRating >= 5) {

            performanceLevel = "Average";

        }

        else {

            performanceLevel = "Needs Improvement";

        }



        // =============================================
        // Response
        // =============================================

        return res.status(200).json({

            success: true,

            employee,

            performances,

            statistics: {

                totalPerformance,

                completedReviews,

                pendingReviews,

                averageRating,

                performanceLevel,

            },

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// UPDATE PERFORMANCE
// Admin / HR
// =====================================================

export const updatePerformance = async (req, res) => {

    try {

        const performance =

            await Performance.findById(

                req.params.id

            );



        if (!performance) {

            return res.status(404).json({

                success: false,

                message: "Performance record not found.",

            });

        }



        const {

            employee,

            department,

            reviewPeriod,

            reviewDate,

            rating,

            strengths,

            weaknesses,

            goals,

            remarks,

            status,

        } = req.body;



        // =============================================
        // Validate Rating
        // =============================================

        if (

            rating !== undefined &&

            (

                Number(rating) < 1 ||

                Number(rating) > 10

            )

        ) {

            return res.status(400).json({

                success: false,

                message: "Rating must be between 1 and 10.",

            });

        }



        // =============================================
        // Update Fields
        // =============================================

        if (employee !== undefined) {

            performance.employee = employee;

        }



        if (department !== undefined) {

            performance.department = department;

        }



        if (reviewPeriod !== undefined) {

            performance.reviewPeriod =
                reviewPeriod;

        }



        if (reviewDate !== undefined) {

            performance.reviewDate =
                reviewDate;

        }



        if (rating !== undefined) {

            performance.rating =
                Number(rating);

        }



        if (strengths !== undefined) {

            performance.strengths =
                strengths;

        }



        if (weaknesses !== undefined) {

            performance.weaknesses =
                weaknesses;

        }



        if (goals !== undefined) {

            performance.goals =
                goals;

        }



        if (remarks !== undefined) {

            performance.remarks =
                remarks;

        }



        if (status !== undefined) {

            performance.status =
                status;

        }



        await performance.save();



        return res.status(200).json({

            success: true,

            message: "Performance updated successfully.",

            performance,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// DELETE PERFORMANCE
// Admin / HR
// =====================================================

export const deletePerformance = async (req, res) => {

    try {

        const performance =

            await Performance.findById(

                req.params.id

            );



        if (!performance) {

            return res.status(404).json({

                success: false,

                message: "Performance record not found.",

            });

        }



        await performance.deleteOne();



        return res.status(200).json({

            success: true,

            message: "Performance deleted successfully.",

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// GET PERFORMANCE STATISTICS
// Admin / HR
// =====================================================

export const getPerformanceStatistics = async (req, res) => {

    try {

        const totalPerformance =

            await Performance.countDocuments();



        const completedReviews =

            await Performance.countDocuments({

                status: "Completed",

            });



        const pendingReviews =

            await Performance.countDocuments({

                status: "Pending",

            });



        const averageRating =

            await Performance.aggregate([

                {

                    $group: {

                        _id: null,

                        averageRating: {

                            $avg: "$rating",

                        },

                    },

                },

            ]);



        return res.status(200).json({

            success: true,

            statistics: {

                totalPerformance,

                completedReviews,

                pendingReviews,

                averageRating:

                    averageRating.length > 0

                        ? Number(

                            averageRating[0]

                                .averageRating

                                .toFixed(2)

                        )

                        : 0,

            },

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =====================================================
// GET MY PERFORMANCE STATISTICS
// Employee Only
// =====================================================

export const getMyPerformanceStatistics = async (req, res) => {

    try {

        // =============================================
        // Find Employee By Logged-in User
        // =============================================

        const employee =

            await Employee.findOne({

                user: req.user._id,

            });



        if (!employee) {

            return res.status(404).json({

                success: false,

                message: "Employee profile not found.",

            });

        }



        // =============================================
        // Employee Performances
        // =============================================

        const performances =

            await Performance.find({

                employee: employee._id,

            });



        const totalPerformance =
            performances.length;



        const completedReviews =
            performances.filter(

                (item) =>

                    item.status === "Completed"

            ).length;



        const pendingReviews =
            performances.filter(

                (item) =>

                    item.status === "Pending"

            ).length;



        // =============================================
        // Average Rating
        // =============================================

        let averageRating = 0;



        if (performances.length > 0) {

            const totalRating =

                performances.reduce(

                    (sum, item) =>

                        sum +

                        Number(

                            item.rating || 0

                        ),

                    0

                );



            averageRating =

                Number(

                    (

                        totalRating /

                        performances.length

                    ).toFixed(2)

                );

        }



        // =============================================
        // Level
        // Rating 1 - 10
        // =============================================

        let performanceLevel =
            "Needs Improvement";



        if (averageRating >= 9) {

            performanceLevel =
                "Excellent";

        }

        else if (averageRating >= 7) {

            performanceLevel =
                "Good";

        }

        else if (averageRating >= 5) {

            performanceLevel =
                "Average";

        }



        return res.status(200).json({

            success: true,

            statistics: {

                totalPerformance,

                completedReviews,

                pendingReviews,

                averageRating,

                performanceLevel,

            },

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};

