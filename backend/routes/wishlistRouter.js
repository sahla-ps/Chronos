
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
  toggleWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../controllers/user/wishlistController");

router.get("/", authMiddleware, getWishlist);
router.post("/toggle", authMiddleware, toggleWishlist);
router.delete("/:productId", authMiddleware, removeFromWishlist);

module.exports = router;
