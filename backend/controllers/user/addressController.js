
const Address = require("../../models/addressSchema");

const validateAddress = (data) => {
  const errors = {};

  const requiredFields = [
    "name",
    "phone",
    "addressLine",
    "city",
    "state",
    "pincode",
    "country",
  ];

  for (const field of requiredFields) {
    if (
      typeof data[field] !== "string" ||
      !data[field].trim()
    ) {
      errors[field] = `${field} is required`;
    }
  }

  if (data.phone && !/^\+?[0-9\s-]{7,20}$/.test(data.phone)) {
    errors.phone = "Invalid phone number";
  }

  if (data.altPhone && !/^\+?[0-9\s-]{7,20}$/.test(data.altPhone)) {
    errors.altPhone = "Invalid alternate phone number";
  }

  if (data.pincode && !/^[a-zA-Z0-9 -]{3,12}$/.test(data.pincode)) {
    errors.pincode = "Invalid postal code";
  }

  if (
    data.addressType &&
    !["Home", "Work", "Other"].includes(data.addressType)
  ) {
    errors.addressType = "Invalid address type";
  }

  return errors;
};

// ADD ADDRESS
const addAddress = async (req, res) => {
  try {
    const errors = validateAddress(req.body);

    if (Object.keys(errors).length) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const {
      addressType,
      name,
      phone,
      altPhone,
      addressLine,
      landmark,
      city,
      state,
      pincode,
      country,
      isDefault,
    } = req.body;

    const addressCount = await Address.countDocuments({
      userId: req.userId,
    });

    if (addressCount >= 10) {
      return res.status(400).json({
        success: false,
        message: "You can save a maximum of 10 addresses",
      });
    }

    const shouldBeDefault = Boolean(isDefault) || addressCount === 0;

    if (shouldBeDefault) {
      await Address.updateMany(
        { userId: req.userId },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.create({
      userId: req.userId,
      addressType: addressType || "Home",
      name: name.trim(),
      phone: phone.trim(),
      altPhone: altPhone?.trim() || "",
      addressLine: addressLine.trim(),
      landmark: landmark?.trim() || "",
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      country: country.trim(),
      isDefault: shouldBeDefault,
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address,
    });
  } catch (error) {
    console.error("Add Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add address",
    });
  }
};

// GET ALL ADDRESSES
const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({
      userId: req.userId,
    }).sort({ isDefault: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error("Get Addresses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve addresses",
    });
  }
};

// GET SINGLE ADDRESS
const getAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    return res.status(200).json({
      success: true,
      address,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    console.error("Get Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve address",
    });
  }
};

// UPDATE ADDRESS
const updateAddress = async (req, res) => {
  try {
    const errors = validateAddress(req.body);

    if (Object.keys(errors).length) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const fields = [
      "addressType",
      "name",
      "phone",
      "altPhone",
      "addressLine",
      "landmark",
      "city",
      "state",
      "pincode",
      "country",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        address[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    if (req.body.isDefault === true) {
      await Address.updateMany(
        { userId: req.userId, _id: { $ne: address._id } },
        { $set: { isDefault: false } }
      );

      address.isDefault = true;
    }

    await address.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    console.error("Update Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update address",
    });
  }
};

// DELETE ADDRESS
const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    // If the deleted address was default, select another one
    if (address.isDefault) {
      const nextAddress = await Address.findOne({
        userId: req.userId,
      }).sort({ createdAt: -1 });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    console.error("Delete Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete address",
    });
  }
};

// SET DEFAULT ADDRESS
const setDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    await Address.updateMany(
      { userId: req.userId },
      { $set: { isDefault: false } }
    );

    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      address,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    console.error("Set Default Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to set default address",
    });
  }
};

module.exports = {
  addAddress,
  getAddresses,
  getAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
