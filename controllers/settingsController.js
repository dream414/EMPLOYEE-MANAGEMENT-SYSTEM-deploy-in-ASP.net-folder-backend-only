import User from "../models/User.js";
import Settings from "../models/settingsModel.js";

// =====================================================
// GET SETTINGS
// GET /api/settings
// =====================================================

export const getSettings = async (req, res) => {
    try {
        // -------------------------------------------------
        // Logged In User
        // -------------------------------------------------

        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated.",
            });
        }

        // -------------------------------------------------
        // Find Logged In User
        // -------------------------------------------------

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // -------------------------------------------------
        // Find Settings
        // -------------------------------------------------

        let settings = await Settings.findOne({
            user: userId,
        });

        // -------------------------------------------------
        // Create Default Settings
        // -------------------------------------------------

        if (!settings) {
            settings = await Settings.create({
                user: userId,

                profile: {
                    fullName: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    profileImage: user.profileImage || "",
                },

                security: {
                    twoFactorAuth: false,
                    lastPasswordChange: null,
                },

                system: {
                    language: "English",
                    theme: "Light",
                    timezone: "Asia/Karachi",
                },

                notifications: {
                    emailNotification: true,
                    leaveNotification: true,
                    attendanceNotification: true,
                    payrollNotification: true,
                },

                status: "Active",
            });
        }

        // -------------------------------------------------
        // Always Sync User Profile
        // -------------------------------------------------

        settings.profile.fullName = user.name || "";
        settings.profile.email = user.email || "";
        settings.profile.phone = user.phone || "";
        settings.profile.profileImage = user.profileImage || "";

        await settings.save();

        // -------------------------------------------------
        // Response
        // -------------------------------------------------

        return res.status(200).json({
            success: true,

            message: "Settings fetched successfully.",

            // Complete settings
            settings,

            // Logged-in user
            user: {
                _id: user._id,
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
                profileImage: user.profileImage || "",
                role: user.role || "",
                isActive: user.isActive ?? true,
            },
        });

    } catch (error) {

        console.error(
            "GET SETTINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch settings.",

            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined,
        });
    }
};


// =====================================================
// UPDATE PROFILE SETTINGS
// PUT /api/settings/profile
// =====================================================

export const updateProfileSettings = async (req, res) => {
    try {
        // -------------------------------------------------
        // Logged In User
        // -------------------------------------------------

        const userId =
            req.user?._id ||
            req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated.",
            });
        }

        // -------------------------------------------------
        // Request Body
        // -------------------------------------------------

        const {
            fullName,
            name,
            email,
            phone,
            profileImage,
        } = req.body;

        // -------------------------------------------------
        // Find User
        // -------------------------------------------------

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // -------------------------------------------------
        // Update User Name
        // -------------------------------------------------

        if (fullName !== undefined) {
            user.name = fullName;
        } else if (name !== undefined) {
            user.name = name;
        }

        // -------------------------------------------------
        // Update Email
        // -------------------------------------------------

        if (email !== undefined) {
            user.email = email;
        }

        // -------------------------------------------------
        // Update Phone
        // -------------------------------------------------

        if (phone !== undefined) {
            user.phone = phone;
        }

        // -------------------------------------------------
        // Update Profile Image
        // -------------------------------------------------

        if (profileImage !== undefined) {
            user.profileImage = profileImage;
        }

        // -------------------------------------------------
        // Save User
        // -------------------------------------------------

        await user.save();

        // -------------------------------------------------
        // Find Existing Settings
        // -------------------------------------------------

        let settings = await Settings.findOne({
            user: userId,
        });

        // -------------------------------------------------
        // Create Settings If Missing
        // -------------------------------------------------

        if (!settings) {
            settings = new Settings({
                user: userId,
            });
        }

        // -------------------------------------------------
        // Sync Settings Profile With User
        // -------------------------------------------------

        settings.profile.fullName =
            user.name || "";

        settings.profile.email =
            user.email || "";

        settings.profile.phone =
            user.phone || "";

        settings.profile.profileImage =
            user.profileImage || "";

        // -------------------------------------------------
        // Save Settings
        // -------------------------------------------------

        await settings.save();

        // -------------------------------------------------
        // Get Updated User
        // -------------------------------------------------

        const updatedUser =
            await User.findById(userId)
                .select("-password");

        // -------------------------------------------------
        // Response
        // -------------------------------------------------

        return res.status(200).json({
            success: true,

            message:
                "Profile settings updated successfully.",

            settings,

            user: {
                _id: updatedUser._id,
                name: updatedUser.name || "",
                email: updatedUser.email || "",
                phone: updatedUser.phone || "",
                profileImage:
                    updatedUser.profileImage || "",
                role: updatedUser.role || "",
                isActive:
                    updatedUser.isActive ?? true,
            },
        });

    } catch (error) {

        console.error(
            "UPDATE PROFILE SETTINGS ERROR:",
            error
        );

        // -------------------------------------------------
        // Duplicate Email
        // -------------------------------------------------

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Email already exists.",
            });
        }

        return res.status(500).json({
            success: false,
            message:
                "Failed to update profile settings.",

            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined,
        });
    }
};


// =====================================================
// UPDATE SECURITY SETTINGS
// PUT /api/settings/security
// =====================================================

export const updateSecuritySettings = async (
    req,
    res
) => {
    try {
        // -------------------------------------------------
        // Logged In User
        // -------------------------------------------------

        const userId =
            req.user?._id ||
            req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated.",
            });
        }

        // -------------------------------------------------
        // Find Settings
        // -------------------------------------------------

        let settings =
            await Settings.findOne({
                user: userId,
            });

        // -------------------------------------------------
        // Create If Missing
        // -------------------------------------------------

        if (!settings) {
            settings = new Settings({
                user: userId,
            });
        }

        // -------------------------------------------------
        // Request Body
        // -------------------------------------------------

        const {
            twoFactorAuth,
            lastPasswordChange,
        } = req.body;

        // -------------------------------------------------
        // Two Factor Authentication
        // -------------------------------------------------

        if (twoFactorAuth !== undefined) {
            settings.security.twoFactorAuth =
                Boolean(twoFactorAuth);
        }

        // -------------------------------------------------
        // Last Password Change
        // -------------------------------------------------

        if (
            lastPasswordChange !== undefined
        ) {
            settings.security.lastPasswordChange =
                lastPasswordChange
                    ? new Date(lastPasswordChange)
                    : null;
        }

        // -------------------------------------------------
        // Save
        // -------------------------------------------------

        await settings.save();

        // -------------------------------------------------
        // Get User
        // -------------------------------------------------

        const user =
            await User.findById(userId)
                .select("-password");

        // -------------------------------------------------
        // Response
        // -------------------------------------------------

        return res.status(200).json({
            success: true,

            message:
                "Security settings updated successfully.",

            settings,

            user: {
                _id: user._id,
                name: user.name || "",
                email: user.email || "",
                role: user.role || "",
            },
        });

    } catch (error) {

        console.error(
            "UPDATE SECURITY SETTINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,

            message:
                "Failed to update security settings.",

            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined,
        });
    }
};


// =====================================================
// UPDATE SYSTEM SETTINGS
// PUT /api/settings/system
// =====================================================

export const updateSystemSettings = async (
    req,
    res
) => {
    try {
        // -------------------------------------------------
        // Logged In User
        // -------------------------------------------------

        const userId =
            req.user?._id ||
            req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated.",
            });
        }

        // -------------------------------------------------
        // Find Settings
        // -------------------------------------------------

        let settings =
            await Settings.findOne({
                user: userId,
            });

        // -------------------------------------------------
        // Create If Missing
        // -------------------------------------------------

        if (!settings) {
            settings = new Settings({
                user: userId,
            });
        }

        // -------------------------------------------------
        // Request Body
        // -------------------------------------------------

        const {
            language,
            theme,
            timezone,
        } = req.body;

        // -------------------------------------------------
        // Language
        // -------------------------------------------------

        if (language !== undefined) {
            settings.system.language =
                language;
        }

        // -------------------------------------------------
        // Theme
        // -------------------------------------------------

        if (theme !== undefined) {
            settings.system.theme =
                theme;
        }

        // -------------------------------------------------
        // Timezone
        // -------------------------------------------------

        if (timezone !== undefined) {
            settings.system.timezone =
                timezone;
        }

        // -------------------------------------------------
        // Save Settings
        // -------------------------------------------------

        await settings.save();

        // -------------------------------------------------
        // Get User
        // -------------------------------------------------

        const user =
            await User.findById(userId)
                .select("-password");

        // -------------------------------------------------
        // Response
        // -------------------------------------------------

        return res.status(200).json({
            success: true,

            message:
                "System settings updated successfully.",

            settings,

            user: {
                _id: user._id,
                name: user.name || "",
                email: user.email || "",
                role: user.role || "",
            },
        });

    } catch (error) {

        console.error(
            "UPDATE SYSTEM SETTINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,

            message:
                "Failed to update system settings.",

            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined,
        });
    }
};


// =====================================================
// UPDATE NOTIFICATION SETTINGS
// PUT /api/settings/notifications
// =====================================================

export const updateNotificationSettings = async (
    req,
    res
) => {
    try {
        // -------------------------------------------------
        // Logged In User
        // -------------------------------------------------

        const userId =
            req.user?._id ||
            req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated.",
            });
        }

        // -------------------------------------------------
        // Find Settings
        // -------------------------------------------------

        let settings =
            await Settings.findOne({
                user: userId,
            });

        // -------------------------------------------------
        // Create If Missing
        // -------------------------------------------------

        if (!settings) {
            settings = new Settings({
                user: userId,
            });
        }

        // -------------------------------------------------
        // Request Body
        // -------------------------------------------------

        const {
            emailNotification,
            leaveNotification,
            attendanceNotification,
            payrollNotification,
        } = req.body;

        // -------------------------------------------------
        // Email Notification
        // -------------------------------------------------

        if (
            emailNotification !== undefined
        ) {
            settings.notifications.emailNotification =
                Boolean(emailNotification);
        }

        // -------------------------------------------------
        // Leave Notification
        // -------------------------------------------------

        if (
            leaveNotification !== undefined
        ) {
            settings.notifications.leaveNotification =
                Boolean(leaveNotification);
        }

        // -------------------------------------------------
        // Attendance Notification
        // -------------------------------------------------

        if (
            attendanceNotification !== undefined
        ) {
            settings.notifications.attendanceNotification =
                Boolean(attendanceNotification);
        }

        // -------------------------------------------------
        // Payroll Notification
        // -------------------------------------------------

        if (
            payrollNotification !== undefined
        ) {
            settings.notifications.payrollNotification =
                Boolean(payrollNotification);
        }

        // -------------------------------------------------
        // Save Settings
        // -------------------------------------------------

        await settings.save();

        // -------------------------------------------------
        // Get User
        // -------------------------------------------------

        const user =
            await User.findById(userId)
                .select("-password");

        // -------------------------------------------------
        // Response
        // -------------------------------------------------

        return res.status(200).json({
            success: true,

            message:
                "Notification settings updated successfully.",

            settings,

            user: {
                _id: user._id,
                name: user.name || "",
                email: user.email || "",
                role: user.role || "",
            },
        });

    } catch (error) {

        console.error(
            "UPDATE NOTIFICATION SETTINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,

            message:
                "Failed to update notification settings.",

            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined,
        });
    }
};

