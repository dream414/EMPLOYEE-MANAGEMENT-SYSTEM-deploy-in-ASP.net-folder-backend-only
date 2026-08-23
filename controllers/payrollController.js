import Payroll from "../models/payrollModel.js";
import Employee from "../models/Employee.js";



// =========================================
// Add Salary
// =========================================

export const addSalary = async (req, res) => {

    try {

        const {

            employee,
            department,
            basicSalary,
            bonus,
            deduction,
            salaryMonth,
            salaryYear,
            paymentDate,
            paymentStatus,
            remarks,

        } = req.body;



        // ==========================
        // Validation
        // ==========================

        if (

            !employee ||
            !department ||
            !basicSalary ||
            !salaryMonth ||
            !salaryYear

        ) {

            return res.status(400).json({

                success: false,

                message: "All required fields are mandatory.",

            });

        }



        // ==========================
        // Check Employee
        // ==========================

        const employeeExists = await Employee.findById(employee);

        if (!employeeExists) {

            return res.status(404).json({

                success: false,

                message: "Employee not found.",

            });

        }



        // ==========================
        // Duplicate Payroll Check
        // ==========================

        const existingPayroll = await Payroll.findOne({

            employee,

            salaryMonth,

            salaryYear,

        });

        if (existingPayroll) {

            return res.status(400).json({

                success: false,

                message: "Salary already generated for this month.",

            });

        }



        // ==========================
        // Net Salary Calculation
        // ==========================

        const netSalary =

            Number(basicSalary) +

            Number(bonus || 0) -

            Number(deduction || 0);



        // ==========================
        // Create Payroll
        // ==========================

        const payroll = await Payroll.create({

            employee,

            department,

            basicSalary,

            bonus,

            deduction,

            netSalary,

            salaryMonth,

            salaryYear,

            paymentDate,

            paymentStatus,

            remarks,

            createdBy: req.user.id,

        });



        return res.status(201).json({

            success: true,

            message: "Salary added successfully.",

            payroll,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =========================================
// Get All Salaries
// =========================================

// export const getAllSalaries = async (req, res) => {

//     try {

//         const {

//             search = "",
//             page = 1,
//             limit = 10,

//         } = req.query;



//         // ==========================
//         // Search Employee
//         // ==========================

//         let employeeIds = [];



//         if (search) {

//             const employees = await Employee.find({

//                 name: {

//                     $regex: search,

//                     $options: "i",

//                 },

//             }).select("_id");



//             employeeIds = employees.map(

//                 (employee) => employee._id

//             );

//         }



//         // ==========================
//         // Search Filter
//         // ==========================

//         const filter = search

//             ? {

//                   employee: {

//                       $in: employeeIds,

//                   },

//               }

//             : {};



//         // ==========================
//         // Pagination
//         // ==========================

//         const currentPage = Number(page);

//         const perPage = Number(limit);

//         const skip =

//             (currentPage - 1) * perPage;



//         // ==========================
//         // Get Salaries
//         // ==========================

//         const salaries = await Payroll.find(filter)

//             .populate(

//                 "employee",

//                 "name email employeeId"

//             )

//             .populate(

//                 "department",

//                 "departmentName"

//             )

//             .sort({

//                 createdAt: -1,

//             })

//             .skip(skip)

//             .limit(perPage);



//         // ==========================
//         // Total Records
//         // ==========================

//         const totalSalaries =

//             await Payroll.countDocuments(filter);



//         // ==========================
//         // Response
//         // ==========================

//         return res.status(200).json({

//             success: true,

//             totalSalaries,

//             currentPage,

//             totalPages: Math.ceil(

//                 totalSalaries / perPage

//             ),

//             salaries,

//         });

//     }

//     catch (error) {

//         return res.status(500).json({

//             success: false,

//             message: error.message,

//         });

//     }

// };
export const getAllSalaries = async (req, res) => {

    try {

        const {
            search = "",
            page = 1,
            limit = 10,
        } = req.query;


        // ==========================
        // Pagination
        // ==========================

        const currentPage = Number(page);
        const perPage = Number(limit);

        const skip =
            (currentPage - 1) * perPage;


        // ==========================
        // Get Salaries
        // ==========================

        const salaries = await Payroll.find()

            // Employee populate
            .populate({
                path: "employee",
                select: "user employeeId",
                populate: {
                    path: "user",
                    select: "name email",
                },
            })

            // Department populate
            .populate(
                "department",
                "departmentName"
            )

            .sort({
                createdAt: -1,
            })

            .skip(skip)

            .limit(perPage);


        // ==========================
        // Search Employee Name
        // ==========================

        let filteredSalaries = salaries;

        if (search) {

            const searchText =
                search.toLowerCase();

            filteredSalaries =
                salaries.filter((salary) => {

                    const employeeName =
                        salary.employee?.user?.name
                        ?.toLowerCase() || "";

                    const employeeId =
                        salary.employee?.employeeId
                        ?.toLowerCase() || "";

                    return (
                        employeeName.includes(searchText) ||
                        employeeId.includes(searchText)
                    );

                });

        }


        // ==========================
        // Total Records
        // ==========================

        const totalSalaries =
            await Payroll.countDocuments();


        // ==========================
        // Response
        // ==========================

        return res.status(200).json({

            success: true,

            totalSalaries,

            currentPage,

            totalPages: Math.ceil(
                totalSalaries / perPage
            ),

            salaries: filteredSalaries,

        });

    }

    catch (error) {

        console.log(
            "GET SALARIES ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =========================================
// Get Single Salary
// =========================================

// export const getSingleSalary = async (req, res) => {

//     try {

//         const { id } = req.params;



//         // ==========================
//         // Check ID
//         // ==========================

//         if (!id) {

//             return res.status(400).json({

//                 success: false,

//                 message: "Salary ID is required.",

//             });

//         }



//         // ==========================
//         // Find Salary
//         // ==========================

//         const salary = await Payroll.findById(id)

//             .populate(

//                 "employee",

//                 "name email employeeId designation"

//             )

//             .populate(

//                 "department",

//                 "departmentName"

//             )

//             .populate(

//                 "createdBy",

//                 "name email"

//             );



//         // ==========================
//         // Salary Not Found
//         // ==========================

//         if (!salary) {

//             return res.status(404).json({

//                 success: false,

//                 message: "Salary record not found.",

//             });

//         }



//         // ==========================
//         // Response
//         // ==========================

//         return res.status(200).json({

//             success: true,

//             salary,

//         });

//     }

//     catch (error) {

//         return res.status(500).json({

//             success: false,

//             message: error.message,

//         });

//     }

// };



export const getSingleSalary = async (req, res) => {
    try {

        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Salary ID is required.",
            });
        }

        const salary = await Payroll.findById(id)

            .populate({
                path: "employee",
                select: "user employeeId",
                populate: {
                    path: "user",
                    select: "name email",
                },
            })

            .populate(
                "department",
                "departmentName"
            )

            .populate(
                "createdBy",
                "name email"
            );

        if (!salary) {
            return res.status(404).json({
                success: false,
                message: "Salary record not found.",
            });
        }

        return res.status(200).json({
            success: true,
            salary,
        });

    } catch (error) {

        console.log(
            "GET SINGLE SALARY ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
// =========================================
// Update Salary
// =========================================

export const updateSalary = async (req, res) => {

    try {

        const { id } = req.params;

        const {

            employee,
            department,
            basicSalary,
            bonus,
            deduction,
            salaryMonth,
            salaryYear,
            paymentDate,
            paymentStatus,
            remarks,

        } = req.body;



        // ==========================
        // Find Salary
        // ==========================

        const payroll = await Payroll.findById(id);

        if (!payroll) {

            return res.status(404).json({

                success: false,

                message: "Salary record not found.",

            });

        }



        // ==========================
        // Check Employee
        // ==========================

        if (employee) {

            const employeeExists = await Employee.findById(employee);

            if (!employeeExists) {

                return res.status(404).json({

                    success: false,

                    message: "Employee not found.",

                });

            }

        }



        // ==========================
        // Duplicate Salary Check
        // ==========================

        if (employee && salaryMonth && salaryYear) {

            const existingPayroll = await Payroll.findOne({

                employee,

                salaryMonth,

                salaryYear,

                _id: { $ne: id },

            });

            if (existingPayroll) {

                return res.status(400).json({

                    success: false,

                    message: "Salary already exists for this month.",

                });

            }

        }



        // ==========================
        // Net Salary Calculation
        // ==========================

        const finalBasicSalary =
            basicSalary ?? payroll.basicSalary;

        const finalBonus =
            bonus ?? payroll.bonus;

        const finalDeduction =
            deduction ?? payroll.deduction;



        const netSalary =

            Number(finalBasicSalary) +

            Number(finalBonus) -

            Number(finalDeduction);



        // ==========================
        // Update Salary
        // ==========================

        payroll.employee =
            employee ?? payroll.employee;

        payroll.department =
            department ?? payroll.department;

        payroll.basicSalary =
            finalBasicSalary;

        payroll.bonus =
            finalBonus;

        payroll.deduction =
            finalDeduction;

        payroll.netSalary =
            netSalary;

        payroll.salaryMonth =
            salaryMonth ?? payroll.salaryMonth;

        payroll.salaryYear =
            salaryYear ?? payroll.salaryYear;

        payroll.paymentDate =
            paymentDate ?? payroll.paymentDate;

        payroll.paymentStatus =
            paymentStatus ?? payroll.paymentStatus;

        payroll.remarks =
            remarks ?? payroll.remarks;



        await payroll.save();



        return res.status(200).json({

            success: true,

            message: "Salary updated successfully.",

            payroll,

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =========================================
// Delete Salary
// =========================================

export const deleteSalary = async (req, res) => {

    try {

        const { id } = req.params;



        // ==========================
        // Find Salary
        // ==========================

        const payroll = await Payroll.findById(id);

        if (!payroll) {

            return res.status(404).json({

                success: false,

                message: "Salary record not found.",

            });

        }



        // ==========================
        // Delete Salary
        // ==========================

        await Payroll.findByIdAndDelete(id);



        return res.status(200).json({

            success: true,

            message: "Salary deleted successfully.",

        });

    }

    catch (error) {

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};
// =========================================
// Payroll Dashboard Statistics
// =========================================

export const payrollStatistics = async (req, res) => {

    try {

        // ==========================
        // Total Payroll
        // ==========================

        const totalPayroll = await Payroll.aggregate([

            {

                $group: {

                    _id: null,

                    totalSalary: {

                        $sum: "$netSalary",

                    },

                },

            },

        ]);



        // ==========================
        // Total Paid
        // ==========================

        const totalPaid = await Payroll.countDocuments({

            paymentStatus: "Paid",

        });



        // ==========================
        // Total Pending
        // ==========================

        const totalPending = await Payroll.countDocuments({

            paymentStatus: "Pending",

        });



        // ==========================
        // Monthly Payroll
        // ==========================

        const monthlyPayroll = await Payroll.aggregate([

            {

                $group: {

                    _id: "$salaryMonth",

                    totalSalary: {

                        $sum: "$netSalary",

                    },

                },

            },

            {

                $sort: {

                    _id: 1,

                },

            },

        ]);



        // ==========================
        // Recent Salary Payments
        // ==========================

        const recentPayments = await Payroll.find()

            .populate(

                "employee",

                "name employeeId"

            )

            .populate(

                "department",

                "departmentName"

            )

            .sort({

                createdAt: -1,

            })

            .limit(5);



        // ==========================
        // Response
        // ==========================

        return res.status(200).json({

            success: true,

            dashboard: {

                totalPayroll:

                    totalPayroll.length > 0

                        ? totalPayroll[0].totalSalary

                        : 0,

                totalPaid,

                totalPending,

                monthlyPayroll,

                recentPayments,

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

// =========================================
// Get My Salary
// Employee Only
// =========================================

export const getMySalary = async (req, res) => {

    try {

        // =========================================
        // Find Employee Linked With Logged-in User
        // =========================================

        const employee = await Employee.findOne({
            user: req.user._id,
        });


        // =========================================
        // Employee Not Found
        // =========================================

        if (!employee) {

            return res.status(404).json({

                success: false,

                message: "Employee record not found.",

            });

        }


        // =========================================
        // Get ALL Salaries Of This Employee
        // =========================================

        const salaries = await Payroll.find({

            employee: employee._id,

        })

        // Employee Information
        .populate({

            path: "employee",

            select: "user employeeId",

            populate: {

                path: "user",

                select: "name email",

            },

        })

        // Department Information
        .populate(

            "department",

            "departmentName"

        )

        // Admin/HR Who Created Salary
        .populate(

            "createdBy",

            "name email"

        );


        // =========================================
        // Response
        // =========================================

        return res.status(200).json({

            success: true,

            salaries,

        });

    }

    catch (error) {

        console.log(

            "GET MY SALARY ERROR:",

            error

        );

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }

};

