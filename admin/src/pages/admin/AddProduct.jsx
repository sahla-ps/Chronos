
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { CloudUpload, X } from "lucide-react";

// API URLs
const PRODUCTS_URL = "http://localhost:5000/products";
const CATEGORIES_URL = "http://localhost:5000/categories";
const BRANDS_URL = "http://localhost:5000/brands";

const getToken = () => localStorage.getItem("adminToken");

const GENDERS = ["Unisex", "Men", "Women"];
const MAX_IMAGES = 10;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputCls = (bad) =>
  `h-[42px] w-full rounded-lg border bg-white px-4 text-[13px] outline-none placeholder:text-neutral-400 focus:border-[#3d1412] ${
    bad ? "border-red-500" : "border-neutral-200"
  }`;

const newId = () => Math.random().toString(36).slice(2);

const emptyVariant = () => ({
  id: newId(),
  sku: "",
  stock: "",
  color: "",
  size: "",
  images: [],
});

function Field({ label, error, hint, children }) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#2a1a18]">
        {label}
      </label>

      <div className="mt-2">{children}</div>

      {hint && !error && (
        <p className="mt-1 text-[10px] text-neutral-400">{hint}</p>
      )}

      {error && (
        <p role="alert" className="mt-1 text-[11px] text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

function AddProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const urlsRef = useRef([]);

  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
    brand: "",
    gender: "Unisex",
    stock: "",
    sizes: "",
    description: "",
    published: true,
    featured: false,
    bestSeller: false,
  });

  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([emptyVariant()]);

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [errors, setErrors] = useState({ variants: {} });
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  // Load categories and brands
  useEffect(() => {
    const headers = {
      Authorization: `Bearer ${getToken()}`,
    };

    const loadOptions = async () => {
      try {
        const [categoryRes, brandRes] = await Promise.all([
          fetch(CATEGORIES_URL, { headers }),
          fetch(BRANDS_URL, { headers }),
        ]);

        if (!categoryRes.ok || !brandRes.ok) {
          throw new Error("Could not load categories or brands.");
        }

        const categoryData = await categoryRes.json();
        const brandData = await brandRes.json();

        setCategories(
          categoryData.categories || categoryData
        );

        setBrands(brandData.brands || brandData);
      } catch (error) {
        setServerError(error.message);
      }
    };

    loadOptions();
  }, []);

  // Load existing product when editing
  useEffect(() => {
    if (!isEdit) {
      setLoading(false);
      return;
    }

    const loadProduct = async () => {
      try {
        const res = await fetch(PRODUCTS_URL, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Could not load products.");
        }

        const productList = data.products || data;

        const product = productList.find(
          (item) => item._id === id
        );

        if (!product) {
          throw new Error("Product not found.");
        }

        setForm({
          name: product.name || "",
          price: product.price ?? "",
          category:
            product.category?._id ||
            product.category ||
            "",
          brand: product.brand || "",
          gender: product.gender || "Unisex",
          stock: product.stock ?? "",
          sizes: (product.sizes || []).join(", "),
          description: product.description || "",
          published: product.published ?? true,
          featured: product.featured ?? false,
          bestSeller: product.bestSeller ?? false,
        });

        const existingImages =
          product.images?.length > 0
            ? product.images
            : product.image
              ? [{ url: product.image, publicId: product.imagePublicId }]
              : [];

        setImages(
          existingImages.map((img) => ({
            id: newId(),
            url: img.url,
            publicId: img.publicId,
            existing: true,
          }))
        );

        setVariants(
          product.variants?.length
            ? product.variants.map((variant) => ({
                id: newId(),
                sku: variant.sku || "",
                stock: String(variant.stock ?? ""),
                color: variant.color || "",
                size: variant.size || "",
                images: (variant.images || []).map((img) => ({
                  id: newId(),
                  url: img.url,
                  publicId: img.publicId,
                  existing: true,
                })),
              }))
            : [emptyVariant()]
        );
      } catch (error) {
        setServerError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, isEdit]);

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const setField = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  // Validate images and create previews
  const toPreviews = (fileList, room) => {
    const picked = Array.from(fileList);
    const good = [];
    let problem = "";

    for (const file of picked) {
      if (!TYPES.includes(file.type)) {
        problem = "Only JPG, PNG or WEBP images are allowed";
      } else if (file.size > MAX_BYTES) {
        problem = "Each image must be 5 MB or smaller";
      } else if (good.length >= room) {
        problem = `You can add up to ${MAX_IMAGES} images`;
      } else {
        const url = URL.createObjectURL(file);
        urlsRef.current.push(url);

        good.push({
          id: newId(),
          file,
          url,
        });
      }
    }

    return { good, problem };
  };

  // Add product images
  const handleImages = (e) => {
    const { good, problem } = toPreviews(
      e.target.files,
      MAX_IMAGES - images.length
    );

    setImages((list) => [...list, ...good]);

    setErrors((current) => ({
      ...current,
      images: problem,
    }));

    e.target.value = "";
  };

  const removeImage = (imageId) => {
    setImages((list) => {
      const image = list.find((item) => item.id === imageId);

      if (image && !image.existing) {
        URL.revokeObjectURL(image.url);
      }

      return list.filter((item) => item.id !== imageId);
    });
  };

  // Update variant
  const updateVariant = (variantId, patch) => {
    setVariants((list) =>
      list.map((variant) =>
        variant.id === variantId
          ? { ...variant, ...patch }
          : variant
      )
    );

    setErrors((current) => ({
      ...current,
      variants: {
        ...current.variants,
        [variantId]: {},
      },
    }));
  };

  // Add variant images
  const handleVariantImages = (variantId, e) => {
    const variant = variants.find(
      (item) => item.id === variantId
    );

    const { good, problem } = toPreviews(
      e.target.files,
      MAX_IMAGES - variant.images.length
    );

    updateVariant(variantId, {
      images: [...variant.images, ...good],
    });

    if (problem) {
      setErrors((current) => ({
        ...current,
        variants: {
          ...current.variants,
          [variantId]: {
            images: problem,
          },
        },
      }));
    }

    e.target.value = "";
  };

  const removeVariantImage = (variantId, imageId) => {
    const variant = variants.find(
      (item) => item.id === variantId
    );

    const image = variant.images.find(
      (item) => item.id === imageId
    );

    if (image && !image.existing) {
      URL.revokeObjectURL(image.url);
    }

    updateVariant(variantId, {
      images: variant.images.filter(
        (item) => item.id !== imageId
      ),
    });
  };

  // Validate form
  const validate = () => {
    const e = { variants: {} };

    if (!form.name.trim()) {
      e.name = "Product name is required";
    }

    if (!form.price || Number(form.price) <= 0) {
      e.price = "Enter a price above 0";
    }

    if (!form.category) {
      e.category = "Select a category";
    }

    if (!form.brand) {
      e.brand = "Select a brand";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      e.stock = "Enter a whole number, 0 or more";
    }

    if (form.description.trim().length < 10) {
      e.description = "Description must be at least 10 characters";
    }

    if (images.length === 0) {
      e.images = "Add at least one product image";
    }

    const seen = new Set();

    variants.forEach((variant) => {
      const ve = {};
      const sku = variant.sku.trim().toUpperCase();

      if (!sku) {
        ve.sku = "SKU is required";
      } else if (seen.has(sku)) {
        ve.sku = "This SKU is used twice";
      }

      seen.add(sku);

      if (
        variant.stock === "" ||
        !Number.isInteger(Number(variant.stock)) ||
        Number(variant.stock) < 0
      ) {
        ve.stock = "Whole number, 0 or more";
      }

      if (!variant.color.trim()) {
        ve.color = "Color is required";
      }

      if (!variant.size.trim()) {
        ve.size = "Size is required";
      }

      if (Object.keys(ve).length) {
        e.variants[variant.id] = ve;
      }
    });

    setErrors(e);

    const { variants: variantErrors, ...rest } = e;

    return (
      Object.keys(rest).length === 0 &&
      Object.keys(variantErrors).length === 0
    );
  };

  // Submit add or edit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;

    const body = new FormData();

    body.append("name", form.name.trim());
    body.append("price", form.price);
    body.append("category", form.category);
    body.append("brand", form.brand);
    body.append("gender", form.gender);
    body.append("stock", form.stock);
    body.append("description", form.description.trim());

    body.append("published", String(form.published));
    body.append("featured", String(form.featured));
    body.append("bestSeller", String(form.bestSeller));

    body.append(
      "sizes",
      JSON.stringify(
        form.sizes
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean)
      )
    );

    // Upload only newly selected main images
    images
      .filter((image) => !image.existing)
      .forEach((image) => {
        body.append("images", image.file);
      });

    // Send existing variant image references too
    body.append(
      "variants",
      JSON.stringify(
        variants.map((variant) => ({
          sku: variant.sku.trim().toUpperCase(),
          stock: Number(variant.stock),
          color: variant.color.trim(),
          size: variant.size.trim(),
          images: variant.images
            .filter((image) => image.existing)
            .map((image) => ({
              url: image.url,
              publicId: image.publicId,
            })),
        }))
      )
    );

    // Upload only new variant images
    variants.forEach((variant, index) => {
      variant.images
        .filter((image) => !image.existing)
        .forEach((image) => {
          body.append(`variantImages_${index}`, image.file);
        });
    });

    setSubmitting(true);

    try {
      const res = await fetch(
        isEdit ? `${PRODUCTS_URL}/${id}` : PRODUCTS_URL,
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
          body,
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setServerError(
          data.message || "Could not save the product."
        );
        return;
      }

      toast.success(
        isEdit
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      navigate("/admin/products");
    } catch (error) {
      setServerError("Network error. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="px-6 py-10 text-center text-neutral-500">
        Loading product...
      </div>
    );
  }

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="mx-auto max-w-[880px]">
        <h1 className="text-[28px] font-semibold text-[#3d1412]">
          {isEdit ? "Edit Product" : "Add New Product"}
        </h1>

        <p className="mt-1 text-[14px] text-neutral-500">
          {isEdit
            ? "Update your CHRONOS product details."
            : "Add products to your CHRONOS collection."}
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 rounded-xl bg-white p-7 shadow-sm"
        >
          <h2 className="text-[18px] font-semibold text-[#2a1a18]">
            Product Information
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Field label="Product Name *" error={errors.name}>
              <input
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Enter product name"
                className={inputCls(errors.name)}
              />
            </Field>

            <Field label="Price *" error={errors.price}>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setField("price", e.target.value)}
                placeholder="Enter price"
                className={inputCls(errors.price)}
              />
            </Field>

            <Field label="Category *" error={errors.category}>
              <select
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                className={inputCls(errors.category)}
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Brand *" error={errors.brand}>
              <select
                value={form.brand}
                onChange={(e) => setField("brand", e.target.value)}
                className={inputCls(errors.brand)}
              >
                <option value="">Select Brand</option>
                {brands.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Gender *">
              <select
                value={form.gender}
                onChange={(e) => setField("gender", e.target.value)}
                className={inputCls(false)}
              >
                {GENDERS.map((gender) => (
                  <option key={gender}>{gender}</option>
                ))}
              </select>
            </Field>

            <Field
              label="Product Stock *"
              error={errors.stock}
              hint="Overall product stock. Variant stock is managed separately."
            >
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => setField("stock", e.target.value)}
                placeholder="Enter overall stock"
                className={inputCls(errors.stock)}
              />
            </Field>
          </div>

          <div className="mt-5">
            <Field
              label="Available Sizes"
              hint="Optional product-level size list. Variant sizes are saved separately."
            >
              <input
                value={form.sizes}
                onChange={(e) => setField("sizes", e.target.value)}
                placeholder="Example: 37, 38, 39, 40"
                className={inputCls(false)}
              />
            </Field>
          </div>

          <div className="mt-5">
            <Field label="Description *" error={errors.description}>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Enter product description"
                className={`w-full rounded-lg border bg-white px-4 py-3 text-[13px] outline-none placeholder:text-neutral-400 focus:border-[#3d1412] ${
                  errors.description
                    ? "border-red-500"
                    : "border-neutral-200"
                }`}
              />
            </Field>
          </div>

          {/* Product images */}
          <div className="mt-5">
            <Field
              label="Product Images *"
              error={errors.images}
              hint={
                isEdit
                  ? "Existing product images are preserved during editing."
                  : "JPG, PNG, WEBP. Maximum 5 MB each. Maximum 10 images."
              }
            >
              {!isEdit && (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center hover:bg-neutral-50">
                  <CloudUpload size={22} strokeWidth={1.5} />
                  <span className="mt-2 text-[13px]">
                    Click to upload product images
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    Select multiple images at once
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImages}
                    className="hidden"
                  />
                </label>
              )}
            </Field>

            {images.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-3">
                {images.map((image) => (
                  <li
                    key={image.id}
                    className="relative h-[72px] w-[72px]"
                  >
                    <img
                      src={image.url}
                      alt=""
                      className="h-full w-full rounded-md border border-neutral-200 object-cover"
                    />

                    {!image.existing && (
                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        aria-label="Remove image"
                        className="absolute -right-2 -top-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Product variants */}
          <div className="mt-8 border-t border-neutral-200 pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#2a1a18]">
                Product Variants
              </h2>

              <button
                type="button"
                onClick={() =>
                  setVariants((list) => [...list, emptyVariant()])
                }
                className="cursor-pointer rounded-lg border border-[#3d1412] px-4 py-2 text-[12px] text-[#3d1412] hover:bg-[#f5ede4]"
              >
                + Add Variant
              </button>
            </div>

            <p className="mt-2 text-[11px] text-neutral-500">
              Create one variant for each Color and Size combination.
            </p>

            <div className="mt-4 space-y-4">
              {variants.map((variant, index) => {
                const ve = errors.variants[variant.id] || {};

                return (
                  <div
                    key={variant.id}
                    className="rounded-lg border border-neutral-200 bg-neutral-50 p-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[13px] font-semibold">
                          Variant #{index + 1}
                        </p>
                        <p className="text-[10px] text-neutral-400">
                          Individual color, size and stock
                        </p>
                      </div>

                      {variants.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Remove variant ${index + 1}`}
                          onClick={() =>
                            setVariants((list) =>
                              list.filter((item) => item.id !== variant.id)
                            )
                          }
                          className="cursor-pointer text-red-500"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <Field label="SKU *" error={ve.sku}>
                        <input
                          value={variant.sku}
                          onChange={(e) =>
                            updateVariant(variant.id, {
                              sku: e.target.value,
                            })
                          }
                          placeholder="Example: WATCH-BLACK-01"
                          className={inputCls(ve.sku)}
                        />
                      </Field>

                      <Field label="Stock *" error={ve.stock}>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={variant.stock}
                          onChange={(e) =>
                            updateVariant(variant.id, {
                              stock: e.target.value,
                            })
                          }
                          placeholder="Enter stock"
                          className={inputCls(ve.stock)}
                        />
                      </Field>

                      <Field label="Color *" error={ve.color}>
                        <input
                          value={variant.color}
                          onChange={(e) =>
                            updateVariant(variant.id, {
                              color: e.target.value,
                            })
                          }
                          placeholder="Example: Black"
                          className={inputCls(ve.color)}
                        />
                      </Field>

                      <Field label="Size *" error={ve.size}>
                        <input
                          value={variant.size}
                          onChange={(e) =>
                            updateVariant(variant.id, {
                              size: e.target.value,
                            })
                          }
                          placeholder="Example: 40"
                          className={inputCls(ve.size)}
                        />
                      </Field>
                    </div>

                    <div className="mt-4">
                      <Field
                        label="Variant Images"
                        error={ve.images}
                        hint="JPG, PNG or WEBP. Maximum 5 MB each."
                      >
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-blue-400 px-4 py-2 text-[12px] text-blue-600 hover:bg-blue-50">
                          <CloudUpload size={14} />
                          Upload Variant Images
                          <input
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) =>
                              handleVariantImages(variant.id, e)
                            }
                            className="hidden"
                          />
                        </label>
                      </Field>

                      {variant.images.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {variant.images.map((image) => (
                            <li
                              key={image.id}
                              className="relative h-[56px] w-[56px]"
                            >
                              <img
                                src={image.url}
                                alt=""
                                className="h-full w-full rounded-md object-cover"
                              />

                              <button
                                type="button"
                                aria-label="Remove image"
                                onClick={() =>
                                  removeVariantImage(
                                    variant.id,
                                    image.id
                                  )
                                }
                                className="absolute -right-2 -top-2 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white"
                              >
                                <X size={10} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Product status */}
          <div className="mt-6 flex flex-wrap gap-6 border-t border-neutral-200 pt-5 text-[12px]">
            {[
              ["published", "Published"],
              ["featured", "Featured"],
              ["bestSeller", "Best Seller"],
            ].map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) =>
                    setField(key, e.target.checked)
                  }
                  className="h-4 w-4 accent-[#3d1412]"
                />
                {label}
              </label>
            ))}
          </div>

          {serverError && (
            <p role="alert" className="mt-5 text-[13px] text-red-500">
              {serverError}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-lg bg-[#3d1412] px-6 py-3 text-[13px] text-white disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEdit
                  ? "Update Product"
                  : "Save Product"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              className="cursor-pointer rounded-lg border border-neutral-300 px-6 py-3 text-[13px]"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
