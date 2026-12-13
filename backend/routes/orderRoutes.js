
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} = require("../controllers/admin/orderController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// Customer: Create order
router.post("/", authMiddleware, createOrder);

// Admin: Get all orders
router.get("/", authMiddleware, adminMiddleware, getAllOrders);

// Admin: Get single order
router.get("/:id", authMiddleware, adminMiddleware, getOrderById);

// Admin: Update order status
router.patch("/:id/status", authMiddleware, adminMiddleware, updateOrderStatus);

module.exports = router;
