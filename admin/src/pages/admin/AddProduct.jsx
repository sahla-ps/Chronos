import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CloudUpload, X } from "lucide-react";

// Adjust these to match your backend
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
const emptyVariant = () => ({ id: newId(), sku: "", stock: "", color: "", size: "", images: [] });

function Field({ label, error, hint, children }) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#2a1a18]">{label}</label>
      <div className="mt-2">{children}</div>
      {hint && !error && <p className="mt-1 text-[10px] text-neutral-400">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

function AddProduct() {
  const navigate = useNavigate();
  const urlsRef = useRef([]);

  const [form, setForm] = useState({
    name: "", price: "", category: "", brand: "", gender: "Unisex",
    stock: "", sizes: "", description: "",
    published: true, featured: false, bestSeller: false,
  });
  const [images, setImages] = useState([]); // [{ id, file, url }]
  const [variants, setVariants] = useState([emptyVariant()]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [errors, setErrors] = useState({ variants: {} });
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // load the dropdown options
  useEffect(() => {
    const headers = { Authorization: `Bearer ${getToken()}` };
    const load = (url, set, key) =>
      fetch(url, { headers })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => set(d[key] || d))
        .catch(() => setServerError("Could not load categories or brands."));
    load(CATEGORIES_URL, setCategories, "categories");
    load(BRANDS_URL, setBrands, "brands");
  }, []);

  // free every preview URL when leaving the page
  useEffect(() => {
    return () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
  };

  // validates a file list and turns the good ones into previews
  const toPreviews = (fileList, room) => {
    const picked = Array.from(fileList);
    const good = [];
    let problem = "";
    for (const file of picked) {
      if (!TYPES.includes(file.type)) problem = "Only JPG, PNG or WEBP images are allowed";
      else if (file.size > MAX_BYTES) problem = "Each image must be 5 MB or smaller";
      else if (good.length >= room) problem = `You can add up to ${MAX_IMAGES} images`;
      else {
        const url = URL.createObjectURL(file);
        urlsRef.current.push(url);
        good.push({ id: newId(), file, url });
      }
    }
    return { good, problem };
  };

  const handleImages = (e) => {
    const { good, problem } = toPreviews(e.target.files, MAX_IMAGES - images.length);
    setImages((list) => [...list, ...good]);
    setErrors((er) => ({ ...er, images: problem }));
    e.target.value = "";
  };

  const removeImage = (id) => {
    setImages((list) => {
      const gone = list.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return list.filter((i) => i.id !== id);
    });
  };

  const updateVariant = (id, patch) => {
    setVariants((list) => list.map((v) => (v.id === id ? { ...v, ...patch } : v)));
    setErrors((e) => ({ ...e, variants: { ...e.variants, [id]: {} } }));
  };

  const handleVariantImages = (id, e) => {
    const v = variants.find((x) => x.id === id);
    const { good, problem } = toPreviews(e.target.files, MAX_IMAGES - v.images.length);
    updateVariant(id, { images: [...v.images, ...good] });
    if (problem) setErrors((er) => ({ ...er, variants: { ...er.variants, [id]: { images: problem } } }));
    e.target.value = "";
  };

  const validate = () => {
    const e = { variants: {} };
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.price || Number(form.price) <= 0) e.price = "Enter a price above 0";
    if (!form.category) e.category = "Select a category";
    if (!form.brand) e.brand = "Select a brand";
    if (form.stock === "" || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0)
      e.stock = "Enter a whole number, 0 or more";
    if (form.description.trim().length < 10) e.description = "Description must be at least 10 characters";
    if (images.length === 0) e.images = "Add at least one product image";

    const seen = new Set();
    variants.forEach((v) => {
      const ve = {};
      const sku = v.sku.trim().toUpperCase();
      if (!sku) ve.sku = "SKU is required";
      else if (seen.has(sku)) ve.sku = "This SKU is used twice";
      seen.add(sku);
      if (v.stock === "" || !Number.isInteger(Number(v.stock)) || Number(v.stock) < 0)
        ve.stock = "Whole number, 0 or more";
      if (!v.color.trim()) ve.color = "Color is required";
      if (!v.size.trim()) ve.size = "Size is required";
      if (Object.keys(ve).length) e.variants[v.id] = ve;
    });

    setErrors(e);
    const { variants: ve, ...rest } = e;
    return Object.keys(rest).length === 0 && Object.keys(ve).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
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
    body.append("published", form.published);
    body.append("featured", form.featured);
    body.append("bestSeller", form.bestSeller);
    body.append(
      "sizes",
      JSON.stringify(form.sizes.split(",").map((s) => s.trim()).filter(Boolean))
    );
    images.forEach((i) => body.append("images", i.file));

    body.append(
      "variants",
      JSON.stringify(
        variants.map((v) => ({
          sku: v.sku.trim().toUpperCase(),
          stock: Number(v.stock),
          color: v.color.trim(),
          size: v.size.trim(),
        }))
      )
    );
    variants.forEach((v, i) =>
      v.images.forEach((img) => body.append(`variantImages_${i}`, img.file))
    );

    setSubmitting(true);
    try {
      const res = await fetch(PRODUCTS_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` }, // no Content-Type: the browser sets it for FormData
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.message || "Could not save the product.");
        return;
      }
      navigate("/admin/products");
    } catch {
      setServerError("Network error. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="mx-auto max-w-[880px]">
        <h1 className="text-[28px] font-semibold text-[#3d1412]">Add New Product</h1>
        <p className="mt-1 text-[14px] text-neutral-500">Add products to your CHRONOS collection.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 rounded-xl bg-white p-7 shadow-sm">
          <h2 className="text-[18px] font-semibold text-[#2a1a18]">Product Information</h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Field label="Product Name *" error={errors.name}>
              <input value={form.name} onChange={(e) => setField("name", e.target.value)}
                placeholder="Enter product name" className={inputCls(errors.name)} aria-invalid={Boolean(errors.name)} />
            </Field>
            <Field label="Price *" error={errors.price}>
              <input type="number" min="0" step="0.01" value={form.price}
                onChange={(e) => setField("price", e.target.value)}
                placeholder="Enter price" className={inputCls(errors.price)} aria-invalid={Boolean(errors.price)} />
            </Field>

            <Field label="Category *" error={errors.category}>
              <select value={form.category} onChange={(e) => setField("category", e.target.value)}
                className={inputCls(errors.category)}>
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Brand *" error={errors.brand}>
              <select value={form.brand} onChange={(e) => setField("brand", e.target.value)}
                className={inputCls(errors.brand)}>
                <option value="">Select Brand</option>
                {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </Field>

            <Field label="Gender *">
              <select value={form.gender} onChange={(e) => setField("gender", e.target.value)}
                className={inputCls(false)}>
                {GENDERS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="Product Stock *" error={errors.stock}
              hint="Overall product stock. Variant stock is managed separately.">
              <input type="number" min="0" step="1" value={form.stock}
                onChange={(e) => setField("stock", e.target.value)}
                placeholder="Enter overall stock" className={inputCls(errors.stock)} aria-invalid={Boolean(errors.stock)} />
            </Field>
          </div>

          <div className="mt-5">
            <Field label="Available Sizes"
              hint="Optional product-level size list. The actual variant sizes are saved separately below.">
              <input value={form.sizes} onChange={(e) => setField("sizes", e.target.value)}
                placeholder="Example: 37, 38, 39, 40" className={inputCls(false)} />
            </Field>
          </div>

          <div className="mt-5">
            <Field label="Description *" error={errors.description}>
              <textarea rows={4} value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Enter product description"
                className={`w-full rounded-lg border bg-white px-4 py-3 text-[13px] outline-none placeholder:text-neutral-400 focus:border-[#3d1412] ${
                  errors.description ? "border-red-500" : "border-neutral-200"}`} />
            </Field>
          </div>

          {/* Product images */}
          <div className="mt-5">
            <Field label="Product Images *" error={errors.images}
              hint="JPG, PNG, WEBP. Maximum 5 MB each. Maximum 10 images.">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center hover:bg-neutral-50">
                <CloudUpload size={22} strokeWidth={1.5} />
                <span className="mt-2 text-[13px]">Click to upload product images</span>
                <span className="text-[10px] text-neutral-400">Select multiple images at once</span>
                <input type="file" multiple accept="image/jpeg,image/png,image/webp"
                  onChange={handleImages} className="hidden" />
              </label>
            </Field>

            {images.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-3">
                {images.map((img) => (
                  <li key={img.id} className="relative h-[72px] w-[72px]">
                    <img src={img.url} alt="" className="h-full w-full rounded-md border border-neutral-200 object-cover" />
                    <button type="button" onClick={() => removeImage(img.id)} aria-label="Remove image"
                      className="absolute -right-2 -top-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white">
                      <X size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Variants */}
          <div className="mt-8 border-t border-neutral-200 pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#2a1a18]">Product Variants</h2>
              <button type="button" onClick={() => setVariants((l) => [...l, emptyVariant()])}
                className="cursor-pointer rounded-lg border border-[#3d1412] px-4 py-2 text-[12px] text-[#3d1412] hover:bg-[#f5ede4]">
                + Add Variant
              </button>
            </div>
            <p className="mt-2 text-[11px] text-neutral-500">
              Create one variant for each Color and Size combination. For example, Blue / 38 and Blue / 39 are two separate variants.
            </p>

            <div className="mt-4 space-y-4">
              {variants.map((v, i) => {
                const ve = errors.variants[v.id] || {};
                return (
                  <div key={v.id} className="rounded-lg border border-neutral-200 bg-neutral-50 p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[13px] font-semibold">Variant #{i + 1}</p>
                        <p className="text-[10px] text-neutral-400">Individual color, size and stock</p>
                      </div>
                      {variants.length > 1 && (
                        <button type="button" aria-label={`Remove variant ${i + 1}`}
                          onClick={() => setVariants((l) => l.filter((x) => x.id !== v.id))}
                          className="cursor-pointer text-red-500"><X size={16} /></button>
                      )}
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <Field label="SKU *" error={ve.sku}>
                        <input value={v.sku} onChange={(e) => updateVariant(v.id, { sku: e.target.value })}
                          placeholder="Example: SHOE-BLUE-38" className={inputCls(ve.sku)} />
                      </Field>
                      <Field label="Stock *" error={ve.stock}>
                        <input type="number" min="0" step="1" value={v.stock}
                          onChange={(e) => updateVariant(v.id, { stock: e.target.value })}
                          placeholder="Enter stock" className={inputCls(ve.stock)} />
                      </Field>
                      <Field label="Color *" error={ve.color}>
                        <input value={v.color} onChange={(e) => updateVariant(v.id, { color: e.target.value })}
                          placeholder="Example: Blue" className={inputCls(ve.color)} />
                      </Field>
                      <Field label="Size *" error={ve.size}>
                        <input value={v.size} onChange={(e) => updateVariant(v.id, { size: e.target.value })}
                          placeholder="Example: 38" className={inputCls(ve.size)} />
                      </Field>
                    </div>

                    <div className="mt-4">
                      <Field label="Variant Images" error={ve.images} hint="JPG, PNG or WEBP. Maximum 5 MB each.">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-blue-400 px-4 py-2 text-[12px] text-blue-600 hover:bg-blue-50">
                          <CloudUpload size={14} /> Upload Variant Images
                          <input type="file" multiple accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleVariantImages(v.id, e)} className="hidden" />
                        </label>
                      </Field>
                      {v.images.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {v.images.map((img) => (
                            <li key={img.id} className="relative h-[56px] w-[56px]">
                              <img src={img.url} alt="" className="h-full w-full rounded-md object-cover" />
                              <button type="button" aria-label="Remove image"
                                onClick={() => updateVariant(v.id, { images: v.images.filter((x) => x.id !== img.id) })}
                                className="absolute -right-2 -top-2 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white">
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

          {/* Flags */}
          <div className="mt-6 flex flex-wrap gap-6 border-t border-neutral-200 pt-5 text-[12px]">
            {[["published", "Published"], ["featured", "Featured"], ["bestSeller", "Best Seller"]].map(([key, text]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={form[key]}
                  onChange={(e) => setField(key, e.target.checked)} className="h-4 w-4 accent-[#3d1412]" />
                {text}
              </label>
            ))}
          </div>

          {serverError && <p role="alert" className="mt-5 text-[13px] text-red-500">{serverError}</p>}

          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={submitting}
              className="cursor-pointer rounded-lg bg-[#3d1412] px-6 py-3 text-[13px] text-white disabled:opacity-60">
              {submitting ? "Saving..." : "Save Product"}
            </button>
            <button type="button" onClick={() => navigate("/admin/products")}
              className="cursor-pointer rounded-lg border border-neutral-300 px-6 py-3 text-[13px]">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;