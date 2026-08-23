import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    // ==========================
    // Get Token From Cookie
    // ==========================

    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access Denied. Please Login First.",
      });
    }

    // ==========================
    // Verify JWT
    // ==========================

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // ==========================
    // Find User
    // ==========================

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    // ==========================
    // Attach User To Request
    // ==========================

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Token",
    });
  }
};


// ==========================
// Authorize Roles
// ==========================

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {

    // ==========================
    // Debug Role
    // ==========================

    console.log("================================");
    console.log("USER ROLE:", req.user?.role);
    console.log("ALLOWED ROLES:", roles);
    console.log("================================");

    // ==========================
    // Check Role
    // ==========================

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access Denied. You are not authorized.",
      });
    }

    next();
  };
};
