
const Brand = require("../../models/brandSchema");
const cloudinary = require("../../config/cloudinary");

// UPLOAD IMAGE TO CLOUDINARY
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "chronos/brands" },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          logo: result.secure_url,
          logoPublicId: result.public_id,
        });
      }
    );

    stream.end(fileBuffer);
  });
};

// DELETE IMAGE FROM CLOUDINARY
const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId);
};

// GET ALL BRANDS
const getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      brands,
    });
  } catch (error) {
    console.error("Get brands error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch brands",
    });
  }
};

// CREATE BRAND
const createBrand = async (req, res) => {
  let uploadedImage;

  try {
    const { name, description, isActive } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Brand name is required",
      });
    }

    const existingBrand = await Brand.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingBrand) {
      return res.status(409).json({
        success: false,
        message: "Brand already exists",
      });
    }

    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file.buffer);
    }

    const brand = await Brand.create({
      name: name.trim(),
      description: description?.trim() || "",
      logo: uploadedImage?.logo || "",
      logoPublicId: uploadedImage?.logoPublicId || "",
      isActive: isActive === "false" ? false : true,
    });

    return res.status(201).json({
      success: true,
      message: "Brand created successfully",
      brand,
    });
  } catch (error) {
    if (uploadedImage?.logoPublicId) {
      await deleteCloudinaryImage(uploadedImage.logoPublicId)
        .catch(console.error);
    }

    console.error("Create brand error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create brand",
    });
  }
};

// UPDATE BRAND
const updateBrand = async (req, res) => {
  let uploadedImage;

  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Brand name is required",
      });
    }

    const existingBrand = await Brand.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
      _id: { $ne: id },
    });

    if (existingBrand) {
      return res.status(409).json({
        success: false,
        message: "Brand name already exists",
      });
    }

    const brand = await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    const oldLogoPublicId = brand.logoPublicId;

    brand.name = name.trim();
    brand.description = description?.trim() || "";

    if (isActive !== undefined) {
      brand.isActive = isActive === "true" || isActive === true;
    }

    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file.buffer);

      brand.logo = uploadedImage.logo;
      brand.logoPublicId = uploadedImage.logoPublicId;
    }

    await brand.save();

    if (req.file && oldLogoPublicId) {
      await deleteCloudinaryImage(oldLogoPublicId).catch(console.error);
    }

    return res.status(200).json({
      success: true,
      message: "Brand updated successfully",
      brand,
    });
  } catch (error) {
    if (uploadedImage?.logoPublicId) {
      await deleteCloudinaryImage(uploadedImage.logoPublicId)
        .catch(console.error);
    }

    console.error("Update brand error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update brand",
    });
  }
};

// DELETE BRAND
const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;

    const brand = await Brand.findByIdAndDelete(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    if (brand.logoPublicId) {
      await deleteCloudinaryImage(brand.logoPublicId).catch(console.error);
    }

    return res.status(200).json({
      success: true,
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.error("Delete brand error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete brand",
    });
  }
};

module.exports = {
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
