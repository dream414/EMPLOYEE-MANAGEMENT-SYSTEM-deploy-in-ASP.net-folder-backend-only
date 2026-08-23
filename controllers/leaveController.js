import Leave from "../models/leaveModel.js";
import Employee from "../models/Employee.js";

// =========================================
// Employee → User Populate Helper
// =========================================

const employeePopulate = {
  path: "employee",
  select:
    "employeeId user employmentType shift qualification experience",
  populate: {
    path: "user",
    select:
      "name username email phone gender designation createdAt",
  },
};

// =========================================
// Add Leave
// Employee applies his/her own leave
// =========================================

export const addLeave = async (req, res) => {
  try {
    console.log("=================================");
    console.log("LEAVE REQUEST BODY:", req.body);
    console.log("LOGGED IN USER:", req.user);
    console.log("LOGGED IN USER ID:", req.user?._id);
    console.log("=================================");

    const {
      leaveType,
      startDate,
      endDate,
      reason,
    } = req.body;

    // =========================================
    // Validate Required Fields
    // =========================================

    if (
      !leaveType ||
      !startDate ||
      !endDate ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message: "All leave fields are required.",
      });
    }

    // =========================================
    // Find Employee Using Logged In User
    // =========================================

    const employee = await Employee.findOne({
      user: req.user._id,
    });

    console.log("FOUND EMPLOYEE:", employee);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message:
          "Employee profile not found for this logged-in user.",
      });
    }

    // =========================================
    // Validate Dates
    // =========================================

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid start or end date.",
      });
    }

    // =========================================
    // End Date Validation
    // =========================================

    if (end < start) {
      return res.status(400).json({
        success: false,
        message:
          "End Date cannot be earlier than Start Date.",
      });
    }

    // =========================================
    // Calculate Total Days
    // =========================================

    const totalDays =
      Math.ceil(
        (end - start) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    // =========================================
    // Create Leave
    // =========================================

    const leave = await Leave.create({
      employee: employee._id,
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
      status: "Pending",
    });

    // =========================================
    // Populate Leave
    // User createdAt also populated
    // =========================================

    const populatedLeave =
      await Leave.findById(leave._id)
        .populate(employeePopulate)
        .populate(
          "approvedBy",
          "name username email"
        );

    return res.status(201).json({
      success: true,
      message: "Leave applied successfully",
      leave: populatedLeave,
    });
  } catch (error) {
    console.log("=================================");
    console.log("ADD LEAVE ERROR:", error);
    console.log("=================================");

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================================
// Get All Leaves
// =========================================
// Employee → Only Own Leaves
// HR/Admin → All Leaves
// =========================================

export const getLeaves = async (req, res) => {
  try {
    const page =
      parseInt(req.query.page) || 1;

    const limit =
      parseInt(req.query.limit) || 5;

    const search =
      req.query.search || "";

    const skip =
      (page - 1) * limit;

    // =========================================
    // Base Query
    // =========================================

    let query = {};

    // =========================================
    // Search Leave Type
    // =========================================

    if (search) {
      query.leaveType = {
        $regex: search,
        $options: "i",
      };
    }

    // =========================================
    // Employee → Only Own Leaves
    // =========================================

    if (req.user.role === "Employee") {
      const employee =
        await Employee.findOne({
          user: req.user._id,
        });

      if (!employee) {
        return res.status(404).json({
          success: false,
          message:
            "Employee profile not found.",
        });
      }

      query.employee = employee._id;
    }

    // =========================================
    // Total Leaves
    // =========================================

    const totalLeaves =
      await Leave.countDocuments(query);

    // =========================================
    // Get Leaves
    // =========================================

    const leaves =
      await Leave.find(query)
        .populate(employeePopulate)
        .populate(
          "approvedBy",
          "name username email"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit);

    // =========================================
    // Response
    // =========================================

    return res.status(200).json({
      success: true,
      leaves,
      currentPage: page,
      totalPages:
        Math.ceil(
          totalLeaves / limit
        ),
      totalLeaves,
    });
  } catch (error) {
    console.log(
      "Get Leaves Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================================
// Get Single Leave
// =========================================
// Employee → Only Own Leave
// HR/Admin → Any Leave
// =========================================

export const getLeave = async (
  req,
  res
) => {
  try {
    const leave =
      await Leave.findById(
        req.params.id
      )
        .populate(employeePopulate)
        .populate(
          "approvedBy",
          "name username email"
        );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave not found",
      });
    }

    // =========================================
    // Employee Ownership Check
    // =========================================

    if (
      req.user.role === "Employee"
    ) {
      const employee =
        await Employee.findOne({
          user: req.user._id,
        });

      if (!employee) {
        return res.status(404).json({
          success: false,
          message:
            "Employee profile not found.",
        });
      }

      if (
        leave.employee._id.toString() !==
        employee._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You can only access your own leave.",
        });
      }
    }

    return res.status(200).json({
      success: true,
      leave,
    });
  } catch (error) {
    console.log(
      "Get Single Leave Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================================
// Update Leave
// =========================================
// Employee → Can update ONLY own Pending leave
// HR/Admin → Can update any leave
// =========================================

export const updateLeave = async (
  req,
  res
) => {
  try {
    const leave =
      await Leave.findById(
        req.params.id
      );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave not found",
      });
    }

    // =========================================
    // Employee Ownership + Status Check
    // =========================================

    if (
      req.user.role === "Employee"
    ) {
      const employee =
        await Employee.findOne({
          user: req.user._id,
        });

      if (!employee) {
        return res.status(404).json({
          success: false,
          message:
            "Employee profile not found.",
        });
      }

      // =========================================
      // Check Ownership
      // =========================================

      if (
        leave.employee.toString() !==
        employee._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You can only update your own leave.",
        });
      }

      // =========================================
      // Employee can only update Pending leave
      // =========================================

      if (
        leave.status !== "Pending"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Only pending leaves can be updated.",
        });
      }
    }

    // =========================================
    // Update Fields
    // =========================================

    if (
      req.body.leaveType !==
      undefined
    ) {
      leave.leaveType =
        req.body.leaveType;
    }

    if (
      req.body.startDate !==
      undefined
    ) {
      leave.startDate =
        req.body.startDate;
    }

    if (
      req.body.endDate !==
      undefined
    ) {
      leave.endDate =
        req.body.endDate;
    }

    if (
      req.body.reason !==
      undefined
    ) {
      leave.reason =
        req.body.reason;
    }

    if (
      req.body.remarks !==
      undefined
    ) {
      leave.remarks =
        req.body.remarks;
    }

    // =========================================
    // Status Update
    // Only HR/Admin should approve/reject
    // =========================================

    if (
      req.body.status !==
      undefined
    ) {
      if (
        req.user.role ===
        "Employee"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Employee cannot change leave status.",
        });
      }

      leave.status =
        req.body.status;

      leave.approvedBy =
        req.user._id;
    }

    // =========================================
    // Validate Dates
    // =========================================

    const start =
      new Date(
        leave.startDate
      );

    const end =
      new Date(
        leave.endDate
      );

    if (
      Number.isNaN(
        start.getTime()
      ) ||
      Number.isNaN(
        end.getTime()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid leave dates.",
      });
    }

    // =========================================
    // End Date Validation
    // =========================================

    if (end < start) {
      return res.status(400).json({
        success: false,
        message:
          "End Date cannot be earlier than Start Date.",
      });
    }

    // =========================================
    // Recalculate Total Days
    // =========================================

    leave.totalDays =
      Math.ceil(
        (end - start) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    await leave.save();

    // =========================================
    // Populate Updated Leave
    // User createdAt also populated
    // =========================================

    const updatedLeave =
      await Leave.findById(
        leave._id
      )
        .populate(employeePopulate)
        .populate(
          "approvedBy",
          "name username email"
        );

    return res.status(200).json({
      success: true,
      message:
        "Leave updated successfully",
      leave: updatedLeave,
    });
  } catch (error) {
    console.log(
      "Update Leave Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================================
// Delete Leave
// =========================================
// Employee → Can delete ONLY own Pending leave
// HR/Admin → Can delete any leave
// =========================================

export const deleteLeave = async (
  req,
  res
) => {
  try {
    const leave =
      await Leave.findById(
        req.params.id
      );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave not found",
      });
    }

    // =========================================
    // Employee Ownership + Status Check
    // =========================================

    if (
      req.user.role === "Employee"
    ) {
      const employee =
        await Employee.findOne({
          user: req.user._id,
        });

      if (!employee) {
        return res.status(404).json({
          success: false,
          message:
            "Employee profile not found.",
        });
      }

      // =========================================
      // Check Ownership
      // =========================================

      if (
        leave.employee.toString() !==
        employee._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You can only delete your own leave.",
        });
      }

      // =========================================
      // Employee can only delete Pending leave
      // =========================================

      if (
        leave.status !== "Pending"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Only pending leaves can be deleted.",
        });
      }
    }

    // =========================================
    // Delete Leave
    // =========================================

    await Leave.findByIdAndDelete(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message:
        "Leave deleted successfully",
    });
  } catch (error) {
    console.log(
      "Delete Leave Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};