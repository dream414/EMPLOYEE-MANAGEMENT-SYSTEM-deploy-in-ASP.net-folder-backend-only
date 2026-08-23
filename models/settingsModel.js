import mongoose from "mongoose";

// =====================================================
// SETTINGS SCHEMA
// =====================================================

const settingsSchema = new mongoose.Schema(
  {
    // ===================================================
    // User Reference
    // ===================================================

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // ===================================================
    // Profile Settings
    // ===================================================

    profile: {
      fullName: {
        type: String,
        default: "",
      },

      email: {
        type: String,
        default: "",
      },

      phone: {
        type: String,
        default: "",
      },

      profileImage: {
        type: String,
        default: "",
      },
    },

    // ===================================================
    // Security Settings
    // ===================================================

    security: {
      twoFactorAuth: {
        type: Boolean,
        default: false,
      },

      lastPasswordChange: {
        type: Date,
        default: null,
      },
    },

    // ===================================================
    // System Settings
    // ===================================================

    system: {
      language: {
        type: String,
        default: "English",
      },

      theme: {
        type: String,
        enum: ["Light", "Dark"],
        default: "Light",
      },

      timezone: {
        type: String,
        default: "Asia/Karachi",
      },
    },

    // ===================================================
    // Notification Settings
    // ===================================================

    notifications: {
      emailNotification: {
        type: Boolean,
        default: true,
      },

      leaveNotification: {
        type: Boolean,
        default: true,
      },

      attendanceNotification: {
        type: Boolean,
        default: true,
      },

      payrollNotification: {
        type: Boolean,
        default: true,
      },
    },

    // ===================================================
    // Status
    // ===================================================

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// MODEL
// =====================================================

const Settings = mongoose.model(
  "Settings",
  settingsSchema
);

export default Settings;