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
      },
    );

    stream.end(fileBuffer);
  });
};

// Delete uploaded images from Cloudinary
const deleteCloudinaryImages = async (publicIds) => {
  await Promise.allSettled(
    publicIds.map((publicId) => cloudinary.uploader.destroy(publicId)),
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
      (file) => file.fieldname === "images",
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
      }),
    );

    // Upload variant images
    for (let i = 0; i < parsedVariants.length; i++) {
      const variantFiles = (req.files || []).filter(
        (file) => file.fieldname === `variantImages_${i}`,
      );

      const variantImages = await Promise.all(
        variantFiles.map(async (file) => {
          const result = await uploadToCloudinary(file.buffer);
          uploadedPublicIds.push(result.publicId);
          return result;
        }),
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
    const products = await Product.find()
      .populate("category", "name")
      .sort({ createdAt: -1 });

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


// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // 1. Store old image IDs BEFORE updating the product
    const oldMainImageIds = [
      product.imagePublicId,
      ...(product.images || []).map((img) => img.publicId),
    ].filter(Boolean);

    // 2. Get form data
    const {
      name,
      description,
      price,
      category,
      brand,
      gender,
      stock,
      published,
      featured,
      bestSeller,
    } = req.body;

    // 3. Validate required fields
    if (
      !name ||
      !description ||
      !price ||
      !category ||
      !brand ||
      stock === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // 4. Parse sizes and variants
    let sizes = [];
    let variants = [];

    try {
      sizes = req.body.sizes ? JSON.parse(req.body.sizes) : [];
      variants = req.body.variants
        ? JSON.parse(req.body.variants)
        : [];
    } catch (error) {
      return res.status(400).json({
        message: "Invalid sizes or variants data",
      });
    }

    // 5. Get newly uploaded main images
    const mainImageFiles = (req.files || []).filter(
      (file) => file.fieldname === "images"
    );

    let updatedImages = product.images || [];

    // 6. Upload new main images if provided
    if (mainImageFiles.length > 0) {
      uploadedImages = await Promise.all(
        mainImageFiles.map((file) =>
          uploadToCloudinary(file.buffer)
        )
      );

      updatedImages = uploadedImages;
    }

    // 7. Update variant images
    const updatedVariants = await Promise.all(
      variants.map(async (variant, index) => {
        const variantFiles = (req.files || []).filter(
          (file) => file.fieldname === `variantImages_${index}`
        );

        let variantImages = variant.images || [];

        if (variantFiles.length > 0) {
          const newVariantImages = await Promise.all(
            variantFiles.map((file) =>
              uploadToCloudinary(file.buffer)
            )
          );

          uploadedImages.push(...newVariantImages);
          variantImages = [
            ...variantImages,
            ...newVariantImages,
          ];
        }

        return {
          sku: variant.sku,
          stock: Number(variant.stock),
          color: variant.color,
          size: variant.size,
          images: variantImages,
        };
      })
    );

    // 8. Update product fields
    product.name = name;
    product.description = description;
    product.price = Number(price);
    product.category = category;
    product.brand = brand;
    product.gender = gender || "Unisex";
    product.stock = Number(stock);
    product.sizes = sizes;
    product.variants = updatedVariants;
    product.published = parseBoolean(published, true);
    product.featured = parseBoolean(featured);
    product.bestSeller = parseBoolean(bestSeller);

    product.images = updatedImages;

    // Keep the first image as the main image
    if (updatedImages.length > 0) {
      product.image = updatedImages[0].url;
      product.imagePublicId = updatedImages[0].publicId;
    }

    // 9. Save updated product
    await product.save();

    // 10. Delete old main images after successful save
    if (mainImageFiles.length > 0 && oldMainImageIds.length > 0) {
      await deleteCloudinaryImages([
        ...new Set(oldMainImageIds),
      ]);
    }

    return res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    // Clean up newly uploaded images if update fails
    const newImageIds = uploadedImages
      .map((img) => img.publicId)
      .filter(Boolean);

    if (newImageIds.length > 0) {
      await deleteCloudinaryImages(newImageIds);
    }

    return res.status(500).json({
      message: "Failed to update product",
      error: error.message,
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
  updateProduct,
  deleteProduct,
};
