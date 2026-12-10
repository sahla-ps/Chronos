
const User = require("../models/userSchema");

const adminMiddleware = async (req, res, next) => {
  try {
    // Find the logged-in user using the ID from authMiddleware
    const user = await User.findById(req.userId).select("role isBlocked");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check whether the account is blocked
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

    // Check whether the user is an admin
    if (user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    // User is a valid admin
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify admin access",
    });
  }
};

module.exports = adminMiddleware;
