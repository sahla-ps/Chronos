const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    color: { type: String, required: true, trim: true },
    size: { type: String, required: true, trim: true },
    images: {
      type: [{ url: String, publicId: String }],
      default: [],
    },
  },
  { timestamps: true },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },

    image: { type: String, required: true },
    imagePublicId: { type: String },
    images: {
      type: [{ url: String, publicId: String }],
      default: [],
    },

    brand: { type: String, required: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    gender: {
      type: String,
      enum: ["Unisex", "Men", "Women"],
      default: "Unisex",
    },

    stock: { type: Number, default: 0, min: 0 },
    sizes: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },

    published: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
