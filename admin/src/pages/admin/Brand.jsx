
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const BRANDS_URL = "http://localhost:5000/brands";

const getToken = () => localStorage.getItem("adminToken");

function Brand() {
    const navigate = useNavigate();

    const [brands, setBrands] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // FETCH BRANDS
    const fetchBrands = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(BRANDS_URL, {
                headers: {
                    Authorization: `Bearer ${getToken()}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load brands.");
            }

            setBrands(data.brands || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    // SEARCH BRANDS
    const filteredBrands = useMemo(() => {
        return brands.filter((brand) =>
            brand.name?.toLowerCase().includes(search.toLowerCase())
        );
    }, [brands, search]);

    // OPEN DELETE MODAL
    const handleDelete = (brand) => {
        setSelectedBrand(brand);
        setShowDeleteModal(true);
    };

    // CONFIRM DELETE
    const confirmDelete = async () => {
        if (!selectedBrand) return;

        try {
            setIsDeleting(true);

            const response = await fetch(
                `${BRANDS_URL}/${selectedBrand._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${getToken()}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete brand.");
            }

            setShowDeleteModal(false);
            setSelectedBrand(null);

            toast.success("Brand deleted successfully!");

            await fetchBrands();

        } catch (err) {
            toast.error(err.message || "Failed to delete brand.");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="min-h-full">

            {/* PAGE HEADER */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-2 text-[10px] font-medium uppercase tracking-[2px] text-[#a58c75]">
                        Inventory Management
                    </p>

                    <h1 className="text-2xl font-semibold text-[#2a1a18]">
                        Brands
                    </h1>

                    <p className="mt-1 text-sm text-[#95877d]">
                        Manage your product brands
                    </p>
                </div>

                <button
                    onClick={() => navigate("/admin/brands/add")}
                    className="rounded-lg bg-[#3d1412] px-5 py-3 text-sm font-medium text-white hover:bg-[#57231f]"
                >
                    + &nbsp; Add Brand
                </button>
            </div>

            {/* SEARCH AND COUNT */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#e9e3db] bg-white px-4 py-3">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="⌕  Search brands..."
                    className="w-full max-w-xs rounded-md border border-[#e5ded6] px-3 py-2.5 text-sm outline-none focus:border-[#3d1412]"
                />

                <p className="text-sm text-[#95877d]">
                    Total Brands:{" "}
                    <span className="font-semibold text-[#2a1a18]">
                        {brands.length}
                    </span>
                </p>
            </div>

            {/* ERROR */}
            {error && (
                <p className="mb-4 text-sm text-red-600">{error}</p>
            )}

            {/* BRAND TABLE */}
            <div className="overflow-x-auto rounded-lg border border-[#e9e3db] bg-white">
                <table className="w-full min-w-[750px] text-left">
                    <thead className="bg-[#f8f5f0]">
                        <tr className="text-[10px] font-semibold uppercase tracking-wider text-[#95877d]">
                            <th className="px-4 py-4">Logo</th>
                            <th className="px-4 py-4">Brand Name</th>
                            <th className="px-4 py-4">Description</th>
                            <th className="px-4 py-4">Status</th>
                            <th className="px-4 py-4 text-center">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#eee9e2]">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="px-4 py-10 text-center text-sm text-gray-500">
                                    Loading brands...
                                </td>
                            </tr>
                        ) : filteredBrands.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-4 py-10 text-center text-sm text-gray-500">
                                    No brands found.
                                </td>
                            </tr>
                        ) : (
                            filteredBrands.map((brand) => (
                                <tr key={brand._id} className="hover:bg-[#fcfaf7]">

                                    <td className="px-4 py-3">
                                        {brand.logo ? (
                                            <img
                                                src={brand.logo}
                                                alt={brand.name}
                                                className="h-14 w-14 rounded-md border border-[#e9e3db] object-contain"
                                            />
                                        ) : (
                                            <div className="flex h-14 w-14 items-center justify-center rounded-md bg-[#f3eee7] text-xs text-[#a58c75]">
                                                No logo
                                            </div>
                                        )}
                                    </td>

                                    <td className="px-4 py-3 text-sm font-semibold text-[#3d2924]">
                                        {brand.name}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-[#95877d]">
                                        {brand.description || "—"}
                                    </td>

                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-full px-3 py-1.5 text-[10px] font-medium ${
                                                brand.isActive
                                                    ? "bg-[#eaf5ed] text-[#538b62]"
                                                    : "bg-[#fcebea] text-[#bd625d]"
                                            }`}
                                        >
                                            {brand.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() =>
                                                    navigate(`/admin/brands/edit/${brand._id}`)
                                                }
                                                title="Edit brand"
                                                className="rounded-md bg-[#f5eee5] px-3 py-2 text-sm text-[#79543e] hover:bg-[#eadbca]"
                                            >
                                                ✎
                                            </button>

                                            <button
                                                onClick={() => handleDelete(brand)}
                                                title="Delete brand"
                                                className="rounded-md bg-[#fff0ef] px-3 py-2 text-sm text-[#c76d68] hover:bg-[#fbdcda]"
                                            >
                                                🗑
                                            </button>
                                        </div>
                                    </td>

                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <p className="mt-4 text-right text-xs text-[#a59a90]">
                Showing {filteredBrands.length} of {brands.length} brands
            </p>

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-7 shadow-2xl">

                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-500">
                            !
                        </div>

                        <h2 className="mb-2 text-xl font-semibold text-[#2a1a18]">
                            Delete Brand?
                        </h2>

                        <p className="mb-7 text-sm leading-6 text-[#95877d]">
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-[#3d2924]">
                                {selectedBrand?.name}
                            </span>
                            ? This action cannot be undone.
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setSelectedBrand(null);
                                }}
                                disabled={isDeleting}
                                className="rounded-lg border border-[#e5ded6] px-5 py-2.5 text-sm font-medium text-[#79543e] hover:bg-[#f8f5f0]"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className="rounded-lg bg-[#3d1412] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#57231f] disabled:opacity-60"
                            >
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default Brand;
