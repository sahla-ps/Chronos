
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const BRANDS_URL = "http://localhost:5000/brands";

function BrandForm() {
    const navigate = useNavigate();
    const { id } = useParams();

    const isEdit = Boolean(id);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [isActive, setIsActive] = useState(true);

    const [loading, setLoading] = useState(isEdit);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // FETCH EXISTING BRAND
    useEffect(() => {
        if (!isEdit) return;

        const fetchBrand = async () => {
            try {
                const response = await fetch(BRANDS_URL, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
                    },
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load brands.");
                }

                const brand = (data.brands || []).find(
                    (item) => item._id === id
                );

                if (!brand) {
                    throw new Error("Brand not found.");
                }

                setName(brand.name || "");
                setDescription(brand.description || "");
                setPreview(brand.logo || "");
                setIsActive(brand.isActive ?? true);

            } catch (err) {
                setError(err.message || "Failed to load brand.");
            } finally {
                setLoading(false);
            }
        };

        fetchBrand();
    }, [id, isEdit]);

    // LOGO VALIDATION AND PREVIEW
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

    // ADD OR UPDATE BRAND
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            setError("Please enter a brand name.");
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
                isEdit ? `${BRANDS_URL}/${id}` : BRANDS_URL,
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
                    data.message ||
                    `Failed to ${isEdit ? "update" : "create"} brand.`
                );
            }

            toast.success(
                isEdit
                    ? "Brand updated successfully!"
                    : "Brand added successfully!"
            );

            setTimeout(() => {
                navigate("/admin/brands");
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
                Loading brand...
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
                    {isEdit ? "Edit Brand" : "Add Brand"}
                </h1>

                <p className="mt-1 text-sm text-[#95877d]">
                    {isEdit
                        ? "Update your existing brand details"
                        : "Create a new product brand"}
                </p>
            </div>

            {/* FORM */}
            <form
                onSubmit={handleSubmit}
                className="max-w-3xl rounded-lg border border-[#e9e3db] bg-white p-6"
            >

                {/* BRAND NAME */}
                <div className="mb-5">
                    <label className="mb-2 block text-sm font-medium text-[#3d2924]">
                        Brand Name
                    </label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter brand name"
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
                        placeholder="Enter brand description"
                        rows="4"
                        className="w-full resize-none rounded-md border border-[#e5ded6] px-4 py-3 text-sm outline-none focus:border-[#3d1412]"
                    />
                </div>

                {/* BRAND LOGO */}
                <div className="mb-5">
                    <label className="mb-2 block text-sm font-medium text-[#3d2924]">
                        Brand Logo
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
                                Logo Preview
                            </p>

                            <img
                                src={preview}
                                alt="Brand logo preview"
                                className="h-32 w-32 rounded-md border border-[#e9e3db] object-contain"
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

                {/* ERROR */}
                {error && (
                    <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {/* BUTTONS */}
                <div className="flex flex-wrap justify-end gap-3 border-t border-[#eee9e2] pt-5">

                    <button
                        type="button"
                        onClick={() => navigate("/admin/brands")}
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
                                ? "Update Brand"
                                : "Save Brand"}
                    </button>

                </div>
            </form>
        </div>
    );
}

export default BrandForm;
