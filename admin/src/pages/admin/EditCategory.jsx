
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const CATEGORIES_URL = "http://localhost:5000/categories";

function EditCategory() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("adminToken");

  // FETCH EXISTING CATEGORY
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await fetch(CATEGORIES_URL, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load categories");
        }

        const category = (data.categories || []).find(
          (item) => item._id === id
        );

        if (!category) {
          throw new Error("Category not found");
        }

        setName(category.name || "");
        setDescription(category.description || "");
        setPreview(category.image || "");
        setIsActive(category.isActive ?? true);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [id]);

  // IMAGE CHANGE
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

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

  // UPDATE CATEGORY
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !description.trim()) {
      setError("Please fill in all required fields.");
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

      const response = await fetch(`${CATEGORIES_URL}/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update category");
      }

      navigate("/admin/categories");
    } catch (err) {
      setError(err.message);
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
      <div className="mx-auto max-w-2xl rounded-xl border border-[#e9e3db] bg-white p-7 shadow-sm">

        {/* PAGE TITLE */}
        <h1 className="mb-6 text-2xl font-semibold text-[#2a1a18]">
          Edit Category
        </h1>

        <form onSubmit={handleSubmit}>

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
              rows="4"
              placeholder="Enter category description"
              className="w-full resize-none rounded-md border border-[#e5ded6] px-4 py-3 text-sm outline-none focus:border-[#3d1412]"
            />
          </div>

          {/* CATEGORY IMAGE */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-[#3d2924]">
              Category Image
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="w-full rounded-md border border-[#e5ded6] px-3 py-3 text-sm"
            />

            {preview && (
              <img
                src={preview}
                alt="Category"
                className="mt-4 h-[138px] w-[138px] rounded-md object-cover"
              />
            )}
          </div>

          {/* CATEGORY STATUS */}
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

          {/* BUTTONS */}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#3d1412] px-5 py-3 text-sm font-medium text-white hover:bg-[#57231f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Updating..." : "Update Category"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/categories")}
              disabled={isSubmitting}
              className="rounded-lg border border-[#e5ded6] px-5 py-3 text-sm text-[#79543e] hover:bg-[#f8f5f0] disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EditCategory;
