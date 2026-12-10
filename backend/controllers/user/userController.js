const User = require("../../models/userSchema");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const TokenBlacklist = require("../../models/tokenBlacklistSchema");

// Generate JWT
const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "15m" });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
};

// Hash refresh token before storing it in MongoDB
const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Refresh token expiry date
const getRefreshTokenExpiry = () => {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
};

// Format user response
const formatUser = (user) => {
  const nameParts = (user.name || "").trim().split(/\s+/);

  return {
    id: user._id,
    name: user.name,
    firstName: user.firstName || nameParts[0] || "",
    lastName: user.lastName || nameParts.slice(1).join(" "),
    email: user.email,
    mobile: user.mobile || "",
    photo: user.photo || "",
  };
};

// SIGNUP
const signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    const errors = {};

    if (typeof name !== "string" || !name.trim()) {
      errors.name = "Full name is required";
    } else if (name.trim().length < 2 || name.trim().length > 100) {
      errors.name = "Name must contain 2 to 100 characters";
    }

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      errors.email = "Email address is required";
    } else if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      errors.email = "Please enter a valid email address";
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      errors.password = "Password must contain 8 to 72 characters";
    } else if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      errors.password =
        "Password must include uppercase, lowercase, number and special character";
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, errors });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        errors: { email: "This email is already registered" },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const accessToken = generateAccessToken(newUser._id);
    const refreshToken = generateRefreshToken(newUser._id);

    // Hash refresh token
    const tokenHash = hashRefreshToken(refreshToken);

    // Save hashed refresh token in MongoDB
    newUser.refreshTokens.push({
      tokenHash,
      expiresAt: getRefreshTokenExpiry(),
    });

    await newUser.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token: accessToken,
      user: formatUser(newUser),
    });
  } catch (error) {
    console.error("Signup Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        errors: { email: "This email is already registered" },
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create account. Please try again later.",
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

    // Generate access and refresh tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Hash refresh token
    const tokenHash = hashRefreshToken(refreshToken);

    // Remove expired refresh tokens
    user.refreshTokens = user.refreshTokens.filter(
      (item) => item.expiresAt > new Date(),
    );

    // Store the new hashed refresh token
    user.refreshTokens.push({
      tokenHash,
      expiresAt: getRefreshTokenExpiry(),
    });

    // Save refresh token in MongoDB
    await user.save();

    // Store refresh token in an HttpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Send access token and user details
    return res.status(200).json({
      success: true,
      message: "Login Successfull",
      token: accessToken,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again later.",
    });
  }
};

// GET LOGGED-IN USER PROFILE
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile",
    });
  }
};

// UPDATE LOGGED-IN USER PROFILE
const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, mobile } = req.body;

    const errors = {};

    if (
      typeof firstName !== "string" ||
      firstName.trim().length < 2 ||
      firstName.trim().length > 50
    ) {
      errors.firstName = "First name must contain 2 to 50 characters";
    }

    if (
      typeof lastName !== "string" ||
      lastName.trim().length < 1 ||
      lastName.trim().length > 50
    ) {
      errors.lastName = "Last name must contain 1 to 50 characters";
    }

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      !normalizedEmail ||
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      errors.email = "Please enter a valid email address";
    }

    if (typeof mobile !== "string" || mobile.trim().length > 20) {
      errors.mobile = "Please enter a valid mobile number";
    }

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, errors });
    }

    const emailExists = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.userId },
    });

    if (emailExists) {
      return res.status(409).json({
        success: false,
        errors: { email: "This email is already in use" },
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        $set: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          name: `${firstName.trim()} ${lastName.trim()}`,
          email: normalizedEmail,
          mobile: mobile.trim(),
        },
      },
      { new: true, runValidators: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: formatUser(updatedUser),
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

//JWT REFRESH TOKEN HANDLER
const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found. Please login again.",
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    // Hash received refresh token
    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();

    // Find user
    const user = await User.findById(decoded.userId);

    if (!user || user.isBlocked) {
      return res.status(401).json({
        success: false,
        message: "User not found or account blocked. Please login again.",
      });
    }

    // Check whether the refresh token exists and is valid
    const storedToken = user.refreshTokens.find(
      (item) =>
        item.tokenHash === tokenHash &&
        item.expiresAt > now
    );

    if (!storedToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token. Please login again.",
      });
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    const newTokenHash = hashRefreshToken(newRefreshToken);
    const newExpiry = getRefreshTokenExpiry();

    // Atomically remove the old token and add the new token
    const result = await User.updateOne(
      {
        _id: user._id,
        isBlocked: false,
        refreshTokens: {
          $elemMatch: {
            tokenHash: tokenHash,
            expiresAt: { $gt: now },
          },
        },
      },
      [
        {
          $set: {
            refreshTokens: {
              $concatArrays: [
                {
                  $filter: {
                    input: "$refreshTokens",
                    as: "token",
                    cond: {
                      $ne: ["$$token.tokenHash", tokenHash],
                    },
                  },
                },
                [
                  {
                    tokenHash: newTokenHash,
                    expiresAt: newExpiry,
                  },
                ],
              ],
            },
          },
        },
      ],
      { updatePipeline: true }
    );

    // If another request already used this token, the update won't match
    if (result.modifiedCount !== 1) {
      return res.status(401).json({
        success: false,
        message: "Refresh token already used or invalid. Please login again.",
      });
    }

    // Set new refresh token cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      token: newAccessToken,
    });

  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(401).json({
      success: false,
      message: "Refresh token expired or invalid. Please login again.",
    });
  }
};

// LOGOUT
const logout = async (req, res) => {
  try {
    // Get access token from Authorization header
    const authHeader = req.headers.authorization;

    console.log("Authorization header:", authHeader ? "Received" : "Missing");

    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    // Blacklist the access token
    if (accessToken) {
      try {
        const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);

        const tokenHash = crypto
          .createHash("sha256")
          .update(accessToken)
          .digest("hex");

        const blacklistEntry = await TokenBlacklist.create({
          tokenHash,
          expiresAt: new Date(decoded.exp * 1000),
        });

        console.log("Access token blacklisted:", blacklistEntry._id);
      } catch (error) {
        console.error("ACCESS TOKEN BLACKLIST ERROR:", error);
      }
    }

    // Revoke refresh token
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET,
        );

        const tokenHash = hashRefreshToken(refreshToken);

        await User.updateOne(
          { _id: decoded.userId },
          { $pull: { refreshTokens: { tokenHash } } },
        );
      } catch (error) {
        // Still clear the cookie if the token is invalid or expired
      }
    }

    // Clear refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

// Change Password

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    const user = await User.findById(req.userId);

    if (!user || user.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Verify current password
    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    // Revoke all refresh tokens after password change
    user.refreshTokens = [];

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password. Please try again.",
    });
  }
};

// ADMIN LOGIN(Dashboard Access)
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

    // Only admins can log in here
    if (user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    const tokenHash = hashRefreshToken(refreshToken);

    user.refreshTokens = user.refreshTokens.filter(
      (item) => item.expiresAt > new Date()
    );

    user.refreshTokens.push({
      tokenHash,
      expiresAt: getRefreshTokenExpiry(),
    });

    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token: accessToken,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again later.",
    });
  }
};

// VERIFY ADMIN
const verifyAdmin = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Admin verified successfully",
    });
  } catch (error) {
    console.error("Admin verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify admin",
    });
  }
};

module.exports = {
  signup,
  login,
  adminLogin,
  verifyAdmin,
  getUserProfile,
  updateUserProfile,
  refreshAccessToken,
  logout,
  changePassword,
};
