
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const CATEGORIES_URL = "http://localhost:5000/categories";

function CategoryForm() {
    const navigate = useNavigate();
    const { id } = useParams();

    // If an ID exists, this is Edit mode.
    const isEdit = Boolean(id);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [isActive, setIsActive] = useState(true);

    const [loading, setLoading] = useState(isEdit);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // FETCH EXISTING CATEGORY (EDIT MODE)
    useEffect(() => {
        if (!isEdit) return;

        const fetchCategory = async () => {
            try {
                const response = await fetch(CATEGORIES_URL, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
                    },
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load categories.");
                }

                const category = (data.categories || []).find(
                    (item) => item._id === id
                );

                if (!category) {
                    throw new Error("Category not found.");
                }

                setName(category.name || "");
                setDescription(category.description || "");
                setPreview(category.image || "");
                setIsActive(category.isActive ?? true);

            } catch (err) {
                setError(err.message || "Failed to load category.");
            } finally {
                setLoading(false);
            }
        };

        fetchCategory();
    }, [id, isEdit]);

    // IMAGE VALIDATION AND PREVIEW
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    // ADD OR UPDATE CATEGORY
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !description.trim()) {
            setError("Please fill in all required fields.");
            return;
        }

        // Image is required only when adding a category.
        if (!isEdit && !image) {
            setError("Please select a category image.");
            return;
        }

        const formData = new FormData();

        formData.append("name", name.trim());
        formData.append("description", description.trim());
        formData.append("isActive", String(isActive));

        if (image) {
            formData.append("image", image);
        }

        try {
            setIsSubmitting(true);
            setError("");

            const response = await fetch(
                isEdit ? `${CATEGORIES_URL}/${id}` : CATEGORIES_URL,
                {
                    method: isEdit ? "PUT" : "POST",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
                    },
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || `Failed to ${isEdit ? "update" : "create"} category.`
                );
            }

            toast.success(
                isEdit
                    ? "Category updated successfully!"
                    : "Category added successfully!"
            );

            setTimeout(() => {
                navigate("/admin/categories");
            }, 1000);

        } catch (err) {
            setError(err.message || "Something went wrong.");
            toast.error(err.message || "Something went wrong.");

        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="py-10 text-center text-sm text-[#95877d]">
                Loading category...
            </div>
        );
    }

    return (
        <div className="min-h-full">

            {/* PAGE HEADER */}
            <div className="mb-6">
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[2px] text-[#a58c75]">
                    Inventory Management
                </p>

                <h1 className="text-2xl font-semibold text-[#2a1a18]">
                    {isEdit ? "Edit Category" : "Add Category"}
                </h1>

                <p className="mt-1 text-sm text-[#95877d]">
                    {isEdit
                        ? "Update your existing product category"
                        : "Create a new product category"}
                </p>
            </div>

            {/* FORM */}
            <form
                onSubmit={handleSubmit}
                className="max-w-3xl rounded-lg border border-[#e9e3db] bg-white p-6"
            >

                {/* CATEGORY NAME */}
                <div className="mb-5">
                    <label className="mb-2 block text-sm font-medium text-[#3d2924]">
                        Category Name
                    </label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter category name"
                        className="w-full rounded-md border border-[#e5ded6] px-4 py-3 text-sm outline-none focus:border-[#3d1412]"
                    />
                </div>

                {/* DESCRIPTION */}
                <div className="mb-5">
                    <label className="mb-2 block text-sm font-medium text-[#3d2924]">
                        Description
                    </label>

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter category description"
                        rows="4"
                        className="w-full resize-none rounded-md border border-[#e5ded6] px-4 py-3 text-sm outline-none focus:border-[#3d1412]"
                    />
                </div>

                {/* CATEGORY IMAGE */}
                <div className="mb-5">
                    <label className="mb-2 block text-sm font-medium text-[#3d2924]">
                        Category Image
                    </label>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="w-full rounded-md border border-[#e5ded6] px-4 py-3 text-sm text-[#79543e] file:mr-4 file:rounded-md file:border-0 file:bg-[#f5eee5] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#79543e]"
                    />

                    <p className="mt-2 text-xs text-[#a59a90]">
                        Accepted formats: JPG, PNG, WEBP. Maximum size: 5 MB.
                    </p>

                    {preview && (
                        <div className="mt-4">
                            <p className="mb-2 text-xs font-medium text-[#95877d]">
                                Image Preview
                            </p>

                            <img
                                src={preview}
                                alt="Category preview"
                                className="h-32 w-32 rounded-md border border-[#e9e3db] object-cover"
                            />
                        </div>
                    )}
                </div>

                {/* STATUS */}
                <div className="mb-6">
                    <label className="mb-2 block text-sm font-medium text-[#3d2924]">
                        Status
                    </label>

                    <select
                        value={String(isActive)}
                        onChange={(e) => setIsActive(e.target.value === "true")}
                        className="w-full rounded-md border border-[#e5ded6] bg-white px-4 py-3 text-sm outline-none focus:border-[#3d1412]"
                    >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {/* ACTION BUTTONS */}
                <div className="flex flex-wrap justify-end gap-3 border-t border-[#eee9e2] pt-5">

                    <button
                        type="button"
                        onClick={() => navigate("/admin/categories")}
                        disabled={isSubmitting}
                        className="rounded-lg border border-[#e5ded6] px-5 py-3 text-sm font-medium text-[#79543e] hover:bg-[#f8f5f0] disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lg bg-[#3d1412] px-5 py-3 text-sm font-medium text-white hover:bg-[#57231f] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting
                            ? "Saving..."
                            : isEdit
                                ? "Update Category"
                                : "Save Category"}
                    </button>

                </div>
            </form>
        </div>
    );
}

export default CategoryForm;
