import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema(
  {
    // =========================================
    // Employee Reference
    // Employee → User
    // =========================================

    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },

    // =========================================
    // Leave Type
    // =========================================

    leaveType: {
      type: String,
      enum: [
        "Casual Leave",
        "Sick Leave",
        "Annual Leave",
        "Maternity Leave",
        "Paternity Leave",
        "Emergency Leave",
        "Unpaid Leave",
      ],
      required: true,
    },

    // =========================================
    // Start Date
    // =========================================

    startDate: {
      type: Date,
      required: true,
    },

    // =========================================
    // End Date
    // =========================================

    endDate: {
      type: Date,
      required: true,
    },

    // =========================================
    // Total Days
    // =========================================

    totalDays: {
      type: Number,
      required: true,
    },

    // =========================================
    // Reason
    // =========================================

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    // =========================================
    // Status
    // =========================================

    status: {
      type: String,
      enum: [
        "Pending",
        "Approved",
        "Rejected",
      ],
      default: "Pending",
    },

    // =========================================
    // Approved By
    // =========================================

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // =========================================
    // Remarks
    // =========================================

    remarks: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// =========================================
// Leave Model
// =========================================

const Leave = mongoose.model(
  "Leave",
  leaveSchema
);

export default Leave;