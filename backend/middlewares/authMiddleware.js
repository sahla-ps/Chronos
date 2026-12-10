const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const TokenBlacklist = require("../models/tokenBlacklistSchema");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token not found",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify access token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Hash the received access token
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Check whether token is blacklisted
    const blacklistedToken = await TokenBlacklist.findOne({
      tokenHash,
    });

    if (blacklistedToken) {
      return res.status(401).json({
        success: false,
        message: "Access token has been revoked. Please login again.",
      });
    }

    req.userId = decoded.userId;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};

module.exports = authMiddleware;