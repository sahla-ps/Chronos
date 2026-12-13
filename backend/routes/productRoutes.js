const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  deleteProduct,
  createProduct,
  updateProduct,
} = require("../controllers/admin/productController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const upload = require("../middlewares/uploadMiddleware");

// CREATE PRODUCT
router.post("/", authMiddleware, adminMiddleware, upload.any(), createProduct);

// GET ALL PRODUCTS
router.get("/", authMiddleware, adminMiddleware, getAllProducts);

// UPDATE PRODUCT
router.put("/:id", authMiddleware, adminMiddleware, upload.any(), updateProduct);

// DELETE PRODUCT
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

module.exports = router;
