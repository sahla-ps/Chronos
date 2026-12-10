
const express = require("express");
const router = express.Router();

const {
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} = require("../controllers/admin/brandController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const upload = require("../middlewares/uploadMiddleware");

router.get("/", authMiddleware, adminMiddleware, getAllBrands);

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  createBrand
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  updateBrand
);

router.delete("/:id", authMiddleware, adminMiddleware, deleteBrand);

module.exports = router;
