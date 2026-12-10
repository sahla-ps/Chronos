
const Product = require("../../models/productSchema");
const cloudinary = require("../../config/cloudinary");

// Upload image buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "chronos/products" },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(fileBuffer);
  });
};

// Delete uploaded images from Cloudinary
const deleteCloudinaryImages = async (publicIds) => {
  await Promise.allSettled(
    publicIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId)
    )
  );
};

// Parse boolean values received through FormData
const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined) return defaultValue;
  return value === "true";
};

// CREATE PRODUCT
const createProduct = async (req, res) => {
  const uploadedPublicIds = [];

  try {
    const {
      name,
      description,
      price,
      category,
      brand,
      gender,
      stock,
      sizes,
      variants,
      published,
      featured,
      bestSeller,
    } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      !description?.trim() ||
      price === undefined ||
      !category ||
      !brand ||
      stock === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product details",
      });
    }

    // Get main product images
    const mainImageFiles = (req.files || []).filter(
      (file) => file.fieldname === "images"
    );

    if (!mainImageFiles.length) {
      return res.status(400).json({
        success: false,
        message: "At least one product image is required",
      });
    }

    // Parse JSON fields
    let parsedSizes;
    let parsedVariants;

    try {
      parsedSizes = JSON.parse(sizes || "[]");
      parsedVariants = JSON.parse(variants || "[]");

      if (!Array.isArray(parsedSizes) || !Array.isArray(parsedVariants)) {
        throw new Error("Sizes and variants must be arrays");
      }
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid sizes or variants data",
      });
    }

    // Upload main product images
    const uploadedImages = await Promise.all(
      mainImageFiles.map(async (file) => {
        const result = await uploadToCloudinary(file.buffer);
        uploadedPublicIds.push(result.publicId);
        return result;
      })
    );

    // Upload variant images
    for (let i = 0; i < parsedVariants.length; i++) {
      const variantFiles = (req.files || []).filter(
        (file) => file.fieldname === `variantImages_${i}`
      );

      const variantImages = await Promise.all(
        variantFiles.map(async (file) => {
          const result = await uploadToCloudinary(file.buffer);
          uploadedPublicIds.push(result.publicId);
          return result;
        })
      );

      parsedVariants[i].images = variantImages;
    }

    // Create product in MongoDB
    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      brand,
      gender: gender || "Unisex",
      stock: Number(stock),
      sizes: parsedSizes,
      variants: parsedVariants,

      // First image
      image: uploadedImages[0].url,
      imagePublicId: uploadedImages[0].publicId,

      // All images
      images: uploadedImages,

      published: parseBoolean(published, true),
      featured: parseBoolean(featured),
      bestSeller: parseBoolean(bestSeller),
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    // Remove uploaded images if product creation fails
    if (uploadedPublicIds.length) {
      await deleteCloudinaryImages(uploadedPublicIds);
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Collect main and variant image public IDs
    const publicIds = [];

    if (product.imagePublicId) {
      publicIds.push(product.imagePublicId);
    }

    product.images.forEach((image) => {
      if (image.publicId) publicIds.push(image.publicId);
    });

    product.variants.forEach((variant) => {
      variant.images.forEach((image) => {
        if (image.publicId) publicIds.push(image.publicId);
      });
    });

    await Product.findByIdAndDelete(id);

    // Delete associated Cloudinary images
    if (publicIds.length) {
      await deleteCloudinaryImages([...new Set(publicIds)]);
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  deleteProduct,
};
