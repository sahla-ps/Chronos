
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
  addAddress,
  getAddresses,
  getAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require("../controllers/user/addressController");

// All address routes require authentication
router.use(authMiddleware);

router.route("/")
  .post(addAddress)
  .get(getAddresses);

router.route("/:id")
  .get(getAddress)
  .put(updateAddress)
  .delete(deleteAddress);

router.patch("/:id/default", setDefaultAddress);

module.exports = router;
