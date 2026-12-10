
const express = require("express");
const router = express.Router();

const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/admin/categoryController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const upload = require("../middlewares/uploadMiddleware");

router.get("/", authMiddleware, adminMiddleware, getAllCategories);

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  createCategory
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  updateCategory
);

router.delete("/:id", authMiddleware, adminMiddleware, deleteCategory);

module.exports = router;
