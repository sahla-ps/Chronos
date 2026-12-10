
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

router.get("/", authMiddleware, adminMiddleware, getAllBrands);
router.post("/", authMiddleware, adminMiddleware, createBrand);
router.put("/:id", authMiddleware, adminMiddleware, updateBrand);
router.delete("/:id", authMiddleware, adminMiddleware, deleteBrand);

module.exports = router;
