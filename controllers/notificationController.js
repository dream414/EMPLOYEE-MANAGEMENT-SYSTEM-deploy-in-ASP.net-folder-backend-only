import mongoose from "mongoose";
import Notification from "../models/notificationModel.js";
import Employee from "../models/Employee.js";
import User from "../models/User.js";


// =========================================
// Send Notification
// =========================================

export const sendNotification = async (req, res) => {

    try {

        const {
            employee,
            title,
            message,
            type,
        } = req.body;


        // =========================================
        // Check Employee
        // =========================================

        const employeeExists =
            await Employee.findById(employee);


        if (!employeeExists) {

            return res.status(404).json({

                success: false,

                message: "Employee not found.",

            });

        }


        // =========================================
        // Create Notification
        // =========================================

        const notification =
            await Notification.create({

                employee,

                title,

                message,

                type,

                sentBy: req.user.id,

            });


        // =========================================
        // Response
        // =========================================

        res.status(201).json({

            success: true,

            message:
                "Notification sent successfully.",

            notification,

        });

    }

    catch (error) {

        console.error(
            "SEND NOTIFICATION ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =========================================
// Get All Notifications
//
// Search:
// Employee Name
// Employee Username
// Title
// Message
// Type
// =========================================

export const getAllNotifications = async (req, res) => {

    try {

        const page =
            Number(req.query.page) || 1;


        const limit =
            Number(req.query.limit) || 10;


        const search =
            req.query.search?.trim() || "";


        // =========================================
        // Step 1
        // Find Users by Name / Username
        // =========================================

        let employeeIds = [];


        if (search) {

            const matchingUsers =
                await User.find({

                    $or: [

                        {
                            name: {
                                $regex: search,
                                $options: "i",
                            },
                        },

                        {
                            username: {
                                $regex: search,
                                $options: "i",
                            },
                        },

                        {
                            email: {
                                $regex: search,
                                $options: "i",
                            },
                        },

                    ],

                }).select("_id");


            // =========================================
            // Step 2
            // Find Employees of Matching Users
            // =========================================

            const userIds =
                matchingUsers.map(
                    (user) => user._id
                );


            if (userIds.length > 0) {

                const matchingEmployees =
                    await Employee.find({

                        user: {
                            $in: userIds,
                        },

                    }).select("_id");


                employeeIds =
                    matchingEmployees.map(
                        (employee) => employee._id
                    );

            }

        }


        // =========================================
        // Step 3
        // Notification Search Query
        // =========================================

        let query = {};


        if (search) {

            query = {

                $or: [

                    // -----------------------------
                    // Search Title
                    // -----------------------------

                    {
                        title: {
                            $regex: search,
                            $options: "i",
                        },
                    },


                    // -----------------------------
                    // Search Message
                    // -----------------------------

                    {
                        message: {
                            $regex: search,
                            $options: "i",
                        },
                    },


                    // -----------------------------
                    // Search Type
                    // -----------------------------

                    {
                        type: {
                            $regex: search,
                            $options: "i",
                        },
                    },


                    // -----------------------------
                    // Search Employee
                    // -----------------------------

                    ...(employeeIds.length > 0
                        ? [
                            {
                                employee: {
                                    $in: employeeIds,
                                },
                            },
                        ]
                        : []),

                ],

            };

        }


        // =========================================
        // Pagination
        // =========================================

        const skip =
            (page - 1) * limit;


        // =========================================
        // Get Notifications
        //
        // Notification
        //      ↓
        // Employee
        //      ↓
        // User
        //      ↓
        // Name / Username / Email
        // =========================================

        const notifications =
            await Notification.find(query)

                .populate({

                    path: "employee",

                    select:
                        "employeeId user",

                    populate: {

                        path: "user",

                        select:
                            "name username email",

                    },

                })

                .populate({

                    path: "sentBy",

                    select:
                        "name username email",

                })

                .sort({

                    createdAt: -1,

                })

                .skip(skip)

                .limit(limit);


        // =========================================
        // Total Notifications
        // =========================================

        const total =
            await Notification.countDocuments(
                query
            );


        // =========================================
        // Response
        // =========================================

        res.status(200).json({

            success: true,

            notifications,

            currentPage: page,

            totalPages: Math.ceil(
                total / limit
            ),

            totalNotifications: total,

        });

    }

    catch (error) {

        console.error(
            "GET ALL NOTIFICATIONS ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =========================================
// Get Employee Notifications
//
// Employee
//    ↓
// User
//    ↓
// Name / Username / Email
// =========================================

// =========================================
// Get Employee Notifications
// Employee -> User -> Name / Username
// =========================================

// export const getEmployeeNotifications = async (
//     req,
//     res
// ) => {

//     try {

//         const employeeId = req.params.id;


//         // =========================================
//         // Check Employee ID
//         // =========================================

//         if (!mongoose.Types.ObjectId.isValid(employeeId)) {

//             return res.status(400).json({

//                 success: false,

//                 message: "Invalid Employee ID.",

//             });

//         }


//         // =========================================
//         // Check Employee Exists
//         // =========================================

//         const employeeExists =
//             await Employee.findById(employeeId);


//         if (!employeeExists) {

//             return res.status(404).json({

//                 success: false,

//                 message: "Employee not found.",

//             });

//         }


//         // =========================================
//         // Get Employee Notifications
//         //
//         // Notification
//         //      ↓
//         // Employee
//         //      ↓
//         // User
//         //      ↓
//         // name / username / email
//         // =========================================

//         const notifications =
//             await Notification.find({

//                 employee: employeeId,

//             })

//                 .populate({

//                     path: "employee",

//                     select: "employeeId user",

//                     populate: {

//                         path: "user",

//                         select:
//                             "name username email",

//                     },

//                 })

//                 .populate({

//                     path: "sentBy",

//                     select:
//                         "name username email",

//                 })

//                 .sort({

//                     createdAt: -1,

//                 });


//         // =========================================
//         // Response
//         // =========================================

//         res.status(200).json({

//             success: true,

//             notifications,

//         });

//     }

//     catch (error) {

//         console.error(
//             "GET EMPLOYEE NOTIFICATIONS ERROR:",
//             error
//         );

//         res.status(500).json({

//             success: false,

//             message: error.message,

//         });

//     }

// };


// =========================================
// Get Employee Notifications
//
// Logged-in User
//       ↓
// Employee
//       ↓
// Notifications
// =========================================

export const getEmployeeNotifications = async (req, res) => {

    try {

        // =========================================
        // Logged-in User ID
        // =========================================

        const userId = req.user.id;


        // =========================================
        // Check Logged-in User
        // =========================================

        if (!userId) {

            return res.status(401).json({

                success: false,

                message: "User not authenticated.",

            });

        }


        // =========================================
        // Find Employee
        //
        // Employee.user === logged-in User ID
        // =========================================

        const employeeExists =
            await Employee.findOne({

                user: userId,

            });


        // =========================================
        // Employee Not Found
        // =========================================

        if (!employeeExists) {

            return res.status(404).json({

                success: false,

                message: "Employee profile not found.",

            });

        }


        // =========================================
        // Get Employee Notifications
        // =========================================

        const notifications =
            await Notification.find({

                employee: employeeExists._id,

            })

                // =========================================
                // Employee
                //      ↓
                // User
                //      ↓
                // Name / Username / Email
                // =========================================

                .populate({

                    path: "employee",

                    select:
                        "employeeId user",

                    populate: {

                        path: "user",

                        select:
                            "name username email",

                    },

                })

                // =========================================
                // Sent By
                // =========================================

                .populate({

                    path: "sentBy",

                    select:
                        "name username email",

                })

                // =========================================
                // Latest First
                // =========================================

                .sort({

                    createdAt: -1,

                });


        // =========================================
        // Response
        // =========================================

        res.status(200).json({

            success: true,

            notifications,

        });

    }

    catch (error) {

        console.error(
            "GET EMPLOYEE NOTIFICATIONS ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};


// =========================================
// Delete Notification
// =========================================

export const deleteNotification = async (
    req,
    res
) => {

    try {

        const notification =
            await Notification.findById(
                req.params.id
            );


        // =========================================
        // Notification Not Found
        // =========================================

        if (!notification) {

            return res.status(404).json({

                success: false,

                message:
                    "Notification not found.",

            });

        }


        // =========================================
        // Delete
        // =========================================

        await Notification.findByIdAndDelete(
            req.params.id
        );


        // =========================================
        // Response
        // =========================================

        res.status(200).json({

            success: true,

            message:
                "Notification deleted successfully.",

        });

    }

    catch (error) {

        console.error(
            "DELETE NOTIFICATION ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};



// =========================================
// Export
// =========================================

export default {

    sendNotification,

    getAllNotifications,

    getEmployeeNotifications,

    deleteNotification,

};