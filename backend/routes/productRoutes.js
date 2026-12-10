const express = require("express");
const router = express.Router();


const {
  getAllProducts,
  deleteProduct,
  createProduct,
} = require("../controllers/admin/productController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const upload = require("../middlewares/uploadMiddleware");

// CREATE PRODUCT
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.array("images", 5),
  createProduct
);

// GET ALL PRODUCTS
router.get("/", authMiddleware, adminMiddleware, getAllProducts);

// DELETE PRODUCT
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

module.exports = router;