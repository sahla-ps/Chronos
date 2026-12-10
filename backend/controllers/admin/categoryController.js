
const Category = require("../../models/categorySchema");
const cloudinary = require("../../config/cloudinary");

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "chronos/categories" },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          image: result.secure_url,
          imagePublicId: result.public_id,
        });
      }
    );

    stream.end(fileBuffer);
  });
};

// Delete image from Cloudinary
const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  await cloudinary.uploader.destroy(publicId);
};

// GET ALL CATEGORIES
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

// CREATE CATEGORY
const createCategory = async (req, res) => {
  let uploadedImage;

  try {
    const { name, description, isActive } = req.body;

    if (!name?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and description are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Category image is required",
      });
    }

    const existingCategory = await Category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    // Upload image to Cloudinary
    uploadedImage = await uploadToCloudinary(req.file.buffer);

    const category = await Category.create({
      name: name.trim(),
      description: description.trim(),
      image: uploadedImage.image,
      imagePublicId: uploadedImage.imagePublicId,
      isActive: isActive === "false" ? false : true,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    // Remove uploaded image if category creation fails
    if (uploadedImage?.imagePublicId) {
      await deleteCloudinaryImage(uploadedImage.imagePublicId)
        .catch(console.error);
    }

    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};

// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  let uploadedImage;

  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    if (!name?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and description are required",
      });
    }

    const existingCategory = await Category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
      _id: { $ne: id },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category name already exists",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const oldImagePublicId = category.imagePublicId;

    category.name = name.trim();
    category.description = description.trim();

    if (isActive !== undefined) {
      category.isActive = isActive === "true" || isActive === true;
    }

    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file.buffer);
      category.image = uploadedImage.image;
      category.imagePublicId = uploadedImage.imagePublicId;
    }

    await category.save();

    if (req.file && oldImagePublicId) {
      await deleteCloudinaryImage(oldImagePublicId).catch(console.error);
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (uploadedImage?.imagePublicId) {
      await deleteCloudinaryImage(uploadedImage.imagePublicId)
        .catch(console.error);
    }

    console.error("Update category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (category.imagePublicId) {
      await deleteCloudinaryImage(category.imagePublicId)
        .catch(console.error);
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete category",
    });
  }
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
