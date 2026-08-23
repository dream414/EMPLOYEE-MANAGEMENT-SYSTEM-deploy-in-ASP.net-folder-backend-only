import Attendance from "../models/attendanceModel.js";
import Employee from "../models/Employee.js";

// ===============================
// Employee Populate Helper
// ===============================

const employeePopulate = {
    path: "employee",
    select: "employeeId user employmentType shift qualification experience",
    populate: {
        path: "user",
        select: "name username email"
    }
};


// ===============================
// Add Attendance
// ===============================

export const addAttendance = async (req, res) => {

    try {

        const attendance = await Attendance.create(req.body);

        // Populate employee + user after creating
        const populatedAttendance = await Attendance.findById(
            attendance._id
        ).populate(employeePopulate);

        res.status(201).json({

            success: true,

            message: "Attendance added successfully",

            attendance: populatedAttendance

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ===============================
// Get All Attendance
// ===============================

export const getAllAttendance = async (req, res) => {

    try {

        const attendance = await Attendance.find()

            .populate(employeePopulate)

            .sort({
                createdAt: -1
            });


        res.status(200).json({

            success: true,

            attendance

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ===============================
// Get Single Attendance
// ===============================

export const getSingleAttendance = async (req, res) => {

    try {

        const attendance = await Attendance.findById(
            req.params.id
        )

        .populate(employeePopulate);


        if (!attendance) {

            return res.status(404).json({

                success: false,

                message: "Attendance not found"

            });

        }


        res.status(200).json({

            success: true,

            attendance

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ===============================
// Get Employee Attendance
// ===============================

export const getEmployeeAttendance = async (req, res) => {

    try {

        const attendance = await Attendance.find({

            employee: req.params.employeeId

        })

        .populate(employeePopulate)

        .sort({

            date: -1

        });


        res.status(200).json({

            success: true,

            attendance

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ===============================
// Update Attendance
// ===============================

export const updateAttendance = async (req, res) => {

    try {

        const attendance = await Attendance.findByIdAndUpdate(

            req.params.id,

            req.body,

            {

                new: true,

                runValidators: true

            }

        );


        if (!attendance) {

            return res.status(404).json({

                success: false,

                message: "Attendance not found"

            });

        }


        // Populate employee + user after update
        const populatedAttendance = await Attendance.findById(
            attendance._id
        ).populate(employeePopulate);


        res.status(200).json({

            success: true,

            message: "Attendance updated successfully",

            attendance: populatedAttendance

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ===============================
// Delete Attendance
// ===============================

export const deleteAttendance = async (req, res) => {

    try {

        const attendance = await Attendance.findByIdAndDelete(

            req.params.id

        );


        if (!attendance) {

            return res.status(404).json({

                success: false,

                message: "Attendance not found"

            });

        }


        res.status(200).json({

            success: true,

            message: "Attendance deleted successfully"

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ===============================
// Get Attendance Statistics
// ===============================

// export const getAttendanceStatistics = async (req, res) => {

//     try {

//         const totalAttendance = await Attendance.countDocuments();


//         const present = await Attendance.countDocuments({

//             status: "Present"

//         });


//         const absent = await Attendance.countDocuments({

//             status: "Absent"

//         });


//         const late = await Attendance.countDocuments({

//             status: "Late"

//         });


//         const halfDay = await Attendance.countDocuments({

//             status: "Half Day"

//         });


//         res.status(200).json({

//             success: true,

//             statistics: {

//                 totalAttendance,

//                 present,

//                 absent,

//                 late,

//                 halfDay

//             }

//         });

//     } catch (error) {

//         res.status(500).json({

//             success: false,

//             message: error.message

//         });

//     }

// };

// ===============================
// Get Attendance Statistics
// ===============================

export const getAttendanceStatistics = async (req, res) => {

    try {

        // ========================================
        // Total Attendance
        // ========================================

        const totalAttendance = await Attendance.countDocuments();


        // ========================================
        // Attendance Status Counts
        // ========================================

        const present = await Attendance.countDocuments({
            status: "Present"
        });


        const absent = await Attendance.countDocuments({
            status: "Absent"
        });


        const late = await Attendance.countDocuments({
            status: "Late"
        });


        const halfDay = await Attendance.countDocuments({
            status: "Half Day"
        });


        const leave = await Attendance.countDocuments({
            status: "Leave"
        });


        // ========================================
        // Recent Attendance
        // ========================================

        const recentAttendance = await Attendance.find()

            .populate(employeePopulate)

            .sort({
                date: -1
            })

            .limit(10);


        // ========================================
        // Calculate Average Working Hours
        // ========================================

        const attendanceWithHours = await Attendance.find({

            workingHours: {
                $nin: ["", "0", null]
            }

        });


        let averageHours = 0;


        if (attendanceWithHours.length > 0) {

            let totalMinutes = 0;


            attendanceWithHours.forEach((item) => {

                const hours = String(item.workingHours || "0");

                // Example:
                // "8"
                // "8.5"
                // "08:30"

                if (hours.includes(":")) {

                    const [h, m] = hours.split(":").map(Number);

                    totalMinutes += (h * 60) + (m || 0);

                } else {

                    totalMinutes += Number(hours) * 60;

                }

            });


            const averageMinutes =
                totalMinutes / attendanceWithHours.length;


            const averageHoursValue =
                averageMinutes / 60;


            averageHours =
                averageHoursValue.toFixed(2);

        }


        // ========================================
        // Response
        // ========================================

        res.status(200).json({

            success: true,

            statistics: {

                totalAttendance,

                present,

                absent,

                late,

                halfDay,

                leave,

                averageHours,

                recentAttendance

            }

        });


    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
// ===============================
// Get My Attendance
// Employee Dashboard
// ===============================

// ===============================
// Get My Attendance
// Employee Dashboard
// ===============================

export const getMyAttendance = async (req, res) => {

  try {

    // ========================================
    // Logged In User
    // ========================================

    console.log(
      "========================================"
    );

    console.log(
      "LOGGED IN USER ID:",
      req.user?._id
    );

    console.log(
      "LOGGED IN USER ROLE:",
      req.user?.role
    );


    // ========================================
    // Find Employee Through User
    // ========================================

    const employee = await Employee.findOne({
      user: req.user._id
    });


    console.log(
      "EMPLOYEE FOUND:",
      employee
    );


    // ========================================
    // Employee Not Found
    // ========================================

    if (!employee) {

      console.log(
        "❌ EMPLOYEE PROFILE NOT FOUND FOR USER:",
        req.user._id
      );

      return res.status(404).json({

        success: false,

        message:
          "Employee Profile Not Found. No Employee record is linked with this logged-in User."

      });

    }


    // ========================================
    // Get Attendance
    // ========================================

    const attendance = await Attendance.find({

      employee: employee._id

    })

      .populate(employeePopulate)

      .sort({
        date: -1
      });


    // ========================================
    // Statistics
    // ========================================

    const totalAttendance =
      attendance.length;


    const present =
      attendance.filter(
        item => item.status === "Present"
      ).length;


    const absent =
      attendance.filter(
        item => item.status === "Absent"
      ).length;


    const late =
      attendance.filter(
        item => item.status === "Late"
      ).length;


    const halfDay =
      attendance.filter(
        item => item.status === "Half Day"
      ).length;


    const leave =
      attendance.filter(
        item => item.status === "Leave"
      ).length;


    // ========================================
    // Average Working Hours
    // ========================================

    const attendanceWithHours =
      attendance.filter(
        item =>
          item.workingHours !== undefined &&
          item.workingHours !== null &&
          String(item.workingHours).trim() !== "" &&
          String(item.workingHours) !== "0"
      );


    let averageHours = 0;


    if (attendanceWithHours.length > 0) {

      let totalMinutes = 0;


      attendanceWithHours.forEach((item) => {

        const hours =
          String(item.workingHours || "0");


        if (hours.includes(":")) {

          const [h, m] =
            hours.split(":").map(Number);


          totalMinutes +=
            (h * 60) + (m || 0);

        } else {

          totalMinutes +=
            Number(hours) * 60;

        }

      });


      const averageMinutes =
        totalMinutes /
        attendanceWithHours.length;


      averageHours =
        (averageMinutes / 60).toFixed(2);

    }


    // ========================================
    // Monthly Attendance
    // ========================================

    const monthlyAttendance = {};


    attendance.forEach((item) => {

      if (!item.date) {
        return;
      }


      const date =
        new Date(item.date);


      const month =
        date.toLocaleString(
          "en-US",
          {
            month: "short"
          }
        );


      if (!monthlyAttendance[month]) {

        monthlyAttendance[month] = {

          total: 0,

          present: 0,

          absent: 0

        };

      }


      monthlyAttendance[month].total++;


      if (
        item.status === "Present"
      ) {

        monthlyAttendance[month].present++;

      }


      if (
        item.status === "Absent"
      ) {

        monthlyAttendance[month].absent++;

      }

    });


    const monthlyAttendanceData =
      Object.entries(monthlyAttendance)
        .map(([month, data]) => ({

          month,

          attendance:
            data.total > 0
              ? Math.round(
                  (
                    data.present /
                    data.total
                  ) * 100
                )
              : 0

        }));


    // ========================================
    // Response
    // ========================================

    return res.status(200).json({

      success: true,

      employeeId:
        employee._id,

      attendance,

      statistics: {

        totalAttendance,

        present,

        absent,

        late,

        halfDay,

        leave,

        averageHours

      },

      monthlyAttendance:
        monthlyAttendanceData

    });

  } catch (error) {

    console.log(
      "❌ Get My Attendance Error:",
      error
    );


    return res.status(500).json({

      success: false,

      message:
        error.message

    });

  }

};