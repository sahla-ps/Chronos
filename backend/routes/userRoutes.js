const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  adminLogin,
  verifyAdmin,
  getUserProfile,
  updateUserProfile,
  refreshAccessToken,
  logout,
  changePassword
} = require("../controllers/user/userController");

const adminMiddleware = require("../middlewares/adminMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");

// Authentication routes
router.post("/signup", signup);
router.post("/login", login);

// Admin login route
router.post("/admin/login", adminLogin);
router.get("/admin/verify", authMiddleware, adminMiddleware, verifyAdmin);

// Profile routes
router.get("/profile", authMiddleware, getUserProfile);
router.put("/profile", authMiddleware, updateUserProfile);

// Token routes
router.post("/refresh", refreshAccessToken);
router.post("/logout", logout);

// Change password route
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;
