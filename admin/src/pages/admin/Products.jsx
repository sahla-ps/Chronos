import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, TriangleAlert, PackageX } from "lucide-react";

const LOW_STOCK_MAX = 5;

// Adjust these two to match your backend
const PRODUCTS_URL = "http://localhost:5000/products";
const getToken = () => localStorage.getItem("adminToken");

const money = (n) =>
  `$${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

function StatCard({ label, value, note, icon: Icon, tone }) {
  const tones = {
    brown: { box: "bg-[#f3ece4] text-[#3d1412]", value: "text-[#3d1412]" },
    amber: { box: "bg-amber-50 text-amber-600", value: "text-orange-600" },
    red: { box: "bg-red-50 text-red-600", value: "text-red-600" },
  }[tone];

  return (
    <div className="flex items-center justify-between rounded-xl bg-white px-6 py-5 shadow-sm">
      <div>
        <p className="text-[12px] text-neutral-500">{label}</p>
        <p className={`mt-2 text-[22px] font-semibold ${tones.value}`}>{value}</p>
        {note && <p className="mt-1 text-[10px] text-neutral-400">{note}</p>}
      </div>
      <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${tones.box}`}>
        <Icon size={20} strokeWidth={1.5} />
      </span>
    </div>
  );
}

function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetch(PRODUCTS_URL, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled) setProducts(data.products || data);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load products.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const total = products.length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_MAX).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  const confirmDelete = async () => {
    try {
      const res = await fetch(`${PRODUCTS_URL}/${toDelete._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error();
      setProducts((list) => list.filter((p) => p._id !== toDelete._id));
      setToDelete(null);
    } catch {
      setError("Could not delete the product.");
      setToDelete(null);
    }
  };

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[26px] font-semibold text-[#3d1412]">Products</h1>
          <p className="mt-1 text-[14px] text-neutral-500">Manage your CHRONOS products</p>
        </div>
        <button
          onClick={() => navigate("/admin/products/add")}
          className="cursor-pointer rounded-lg bg-[#3d1412] px-5 py-3 text-[13px] text-white transition-opacity hover:opacity-90"
        >
          + Add Product
        </button>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <StatCard label="Total Products" value={total} icon={Package} tone="brown" />
        <StatCard
          label="Low Stock Products"
          value={lowStock}
          note={`1–${LOW_STOCK_MAX} items remaining`}
          icon={TriangleAlert}
          tone="amber"
        />
        <StatCard
          label="Out of Stock"
          value={outOfStock}
          note="No stock available"
          icon={PackageX}
          tone="red"
        />
      </div>

      {error && (
        <p role="alert" className="mt-6 text-[13px] text-red-500">{error}</p>
      )}

      {/* Table */}
      <div className="mt-8 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead className="bg-[#f5ede4] text-[14px] font-semibold text-[#2a1a18]">
              <tr>
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-neutral-500">
                    Loading products...
                  </td>
                </tr>
              )}

              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-neutral-500">
                    No products yet.
                  </td>
                </tr>
              )}

              {products.map((p) => {
                const image = p.images?.[0] || p.image;
                const category = p.category?.name || p.category || "-";

                return (
                  <tr key={p._id} className="border-t border-neutral-800/80">
                    <td className="px-6 py-4">
                      {image ? (
                        <img
                          src={image}
                          alt={p.name}
                          className="h-[55px] w-[55px] rounded-md object-cover"
                        />
                      ) : (
                        <div className="h-[55px] w-[55px] rounded-md bg-neutral-200" />
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-[#2a1a18]">{p.name}</td>
                    <td className="px-6 py-4 text-neutral-500">{category}</td>
                    <td className="px-6 py-4 font-medium text-[#2a1a18]">{money(p.price)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[12px] ${
                          p.stock === 0
                            ? "bg-red-100 text-red-600"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => navigate(`/admin/products/${p._id}/edit`)}
                        className="cursor-pointer text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setToDelete(p)}
                        className="ml-4 cursor-pointer text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation */}
      {toDelete && (
        <div
          onClick={() => setToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-xl bg-white p-6"
          >
            <h2 className="text-[16px] font-semibold text-[#3d1412]">Delete product?</h2>
            <p className="mt-2 text-[13px] text-neutral-500">
              "{toDelete.name}" will be removed permanently.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setToDelete(null)}
                className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 text-[13px]"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-[13px] text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;