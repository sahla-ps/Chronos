import { useEffect, useState } from "react";
import {
  RefreshCw,
  Package,
  Eye,
  X,
  CalendarDays,
  IndianRupee,
  UserRound,
  MapPin,
  Clock,
  CreditCard,
} from "lucide-react";

const API_URL = "http://localhost:5000/orders";

const STATUS_OPTIONS = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const TIMELINE_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
];

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  // FETCH ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("adminToken");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // FORMAT PRICE
  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  // STATUS COLORS
  const getStatusColor = (status) => {
    const colors = {
      Pending: "bg-yellow-100 text-yellow-700",
      Processing: "bg-blue-100 text-blue-700",
      Shipped: "bg-purple-100 text-purple-700",
      Delivered: "bg-green-100 text-green-700",
      Cancelled: "bg-red-100 text-red-700",
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  // ORDER ID
  const getOrderId = (order) =>
    order.orderNumber || order._id?.slice(-6).toUpperCase();

  // CUSTOMER NAME
  const getCustomerName = (order) => {
    const address = order.shippingAddress || {};

    return (
      [address.firstName, address.lastName].filter(Boolean).join(" ") ||
      order.user?.name ||
      "Customer"
    );
  };

  // SHIPPING ADDRESS
  const getAddress = (address = {}) =>
    [
      address.city,
      address.postal,
      address.country,
      address.phone,
    ]
      .filter(Boolean)
      .join(", ");

  // GET PRODUCT IMAGE URL
  // Supports full URLs (Cloudinary), relative backend paths, and image objects.
  const getProductImage = (item) => {
    const image = item?.image;

    if (!image) return "";

    let imageUrl = "";

    if (typeof image === "string") {
      imageUrl = image.trim();
    } else if (typeof image === "object") {
      imageUrl =
        image.secure_url ||
        image.url ||
        image.path ||
        image.imageUrl ||
        "";
    }

    if (!imageUrl) return "";

    // Keep absolute URLs unchanged. Prefix relative image paths with backend origin.
    if (/^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("data:")) {
      return imageUrl;
    }

    return `http://localhost:5000/${imageUrl.replace(/^\//, "")}`;
  };

  // UPDATE ORDER STATUS
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdating(true);

      const token = localStorage.getItem("adminToken");

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderStatus: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update order status");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?._id === orderId
          ? { ...previousOrder, orderStatus: newStatus }
          : previousOrder
      );
    } catch (err) {
      console.error("Update status error:", err);
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  // TIMELINE CURRENT STATUS
  const currentStatusIndex = selectedOrder
    ? TIMELINE_STATUSES.indexOf(selectedOrder.orderStatus)
    : -1;

  return (
    <div className="px-6 py-8 md:px-10">

      {/* PAGE HEADER */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a58b70]">
            Chronos Admin
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-[#351511]">
            Orders Management
          </h1>

          <p className="mt-1 text-xs text-gray-500">
            View and manage customer orders
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-md bg-[#351511] px-4 py-3 text-xs text-white hover:bg-[#57251e] disabled:opacity-60"
        >
          <RefreshCw size={14} />
          Refresh Orders
        </button>
      </div>

      {/* TOTAL ORDERS */}
      <div className="mb-6 flex w-full max-w-[250px] items-center gap-4 rounded-lg border border-gray-200 bg-white p-4">
        <div className="rounded-lg bg-[#f5eee8] p-3 text-[#70483c]">
          <Package size={20} />
        </div>

        <div>
          <p className="text-[11px] text-gray-500">
            Total Orders
          </p>

          <h2 className="mt-1 text-xl font-semibold text-[#351511]">
            {orders.length}
          </h2>
        </div>
      </div>

      {/* ORDERS TABLE */}
      {loading ? (
        <p className="py-10 text-center text-sm text-gray-500">
          Loading orders...
        </p>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white py-12 text-center">
          <Package
            className="mx-auto mb-3 text-gray-400"
            size={30}
          />
          <p className="text-sm text-gray-500">
            No orders found.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full min-w-[1100px] text-left text-xs">
            <thead className="bg-[#faf7f4] text-[10px] uppercase text-gray-500">
              <tr>
                <th className="px-4 py-4">Order ID</th>
                <th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Products</th>
                <th className="px-4 py-4">Total Amount</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => {
                const productCount = (order.items || []).reduce(
                  (total, item) => total + item.qty,
                  0
                );

                return (
                  <tr
                    key={order._id}
                    className="border-t border-gray-100"
                  >
                    <td className="px-4 py-5 font-semibold text-[#51251e]">
                      #{getOrderId(order)}
                    </td>

                    <td className="px-4 py-5">
                      <p className="font-medium text-gray-800">
                        {getCustomerName(order)}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        {order.shippingAddress?.email ||
                          order.user?.email ||
                          "No email"}
                      </p>
                    </td>

                    <td className="px-4 py-5 text-gray-600">
                      {order.items.length} product(s) × {productCount} item(s)
                    </td>

                    <td className="px-4 py-5 font-semibold text-[#51251e]">
                      {formatPrice(order.totalAmount)}
                    </td>

                    <td className="px-4 py-5 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-4 py-5">
                      <div className="flex flex-col items-start gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-medium ${getStatusColor(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus}
                        </span>

                        <select
                          value={order.orderStatus || "Pending"}
                          disabled={updating}
                          onChange={(e) =>
                            updateOrderStatus(
                              order._id,
                              e.target.value
                            )
                          }
                          className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] outline-none focus:border-[#70483c]"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1.5 rounded-md border border-[#e5d8d0] px-3 py-2 text-[10px] font-medium text-[#70483c] hover:bg-[#faf4ef]"
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}


      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-[580px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between bg-[#351511] px-5 py-4 text-white">
              <div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#c4a27f]">
                  Order Details
                </p>

                <h2 className="mt-1 text-lg font-semibold">
                  #{getOrderId(selectedOrder)}
                </h2>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-md border border-white/30 p-2 hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="space-y-4 overflow-y-auto p-5">

              {/* ORDER DATE AND TOTAL */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#eee5df] bg-[#faf7f4] p-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <CalendarDays size={14} />
                    <span className="text-[10px]">Order Date</span>
                  </div>

                  <p className="mt-1 text-xs font-semibold text-[#351511]">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <div className="rounded-lg border border-[#eee5df] bg-[#faf7f4] p-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <IndianRupee size={14} />
                    <span className="text-[10px]">Total Amount</span>
                  </div>

                  <p className="mt-1 text-xs font-semibold text-[#351511]">
                    {formatPrice(selectedOrder.totalAmount)}
                  </p>
                </div>
              </div>

              {/* CUSTOMER INFORMATION */}
              <section>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-medium text-[#60463e]">
                  <UserRound size={15} />
                  Customer Information
                </h3>

                <div className="rounded-lg border border-[#eee5df] p-3">
                  <p className="text-xs font-semibold text-gray-800">
                    {getCustomerName(selectedOrder)}
                  </p>

                  <p className="mt-1 text-[11px] text-gray-500">
                    {selectedOrder.shippingAddress?.email ||
                      selectedOrder.user?.email ||
                      "Email not available"}
                  </p>
                </div>
              </section>

              {/* SHIPPING ADDRESS */}
              <section>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-medium text-[#60463e]">
                  <MapPin size={15} />
                  Shipping Address
                </h3>

                <div className="rounded-lg border border-[#eee5df] p-3 text-[11px] leading-6 text-gray-600">
                  {getAddress(selectedOrder.shippingAddress) ||
                    "Shipping address not available"}
                </div>
              </section>

              {/* ORDERED PRODUCTS */}
              <section>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-medium text-[#60463e]">
                  <Package size={15} />
                  Ordered Products
                </h3>

                <div className="space-y-2">
                  {(selectedOrder.items || []).map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#eee5df] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#f5eee8]">
                          <Package
                            size={22}
                            className="absolute text-[#70483c]"
                          />
                          {getProductImage(item) && (
                            <img
                              src={getProductImage(item)}
                              alt={item.name || "Product"}
                              className="relative z-10 h-full w-full bg-[#f5eee8] object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="break-words text-xs font-semibold text-gray-800">
                            {item.name}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500">
                            Quantity: {item.qty}
                          </p>
                        </div>
                      </div>

                      <p className="shrink-0 text-xs font-semibold text-[#51251e]">
                        {formatPrice(item.price * item.qty)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* TOTAL AMOUNT ONLY */}
                <div className="mt-3 flex justify-between rounded-lg bg-[#faf7f4] px-3 py-4">
                  <span className="text-xs text-gray-600">
                    Total Amount
                  </span>

                  <span className="text-sm font-semibold text-[#51251e]">
                    {formatPrice(selectedOrder.totalAmount)}
                  </span>
                </div>
              </section>

              {/* ORDER STATUS TIMELINE */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-xs font-medium text-[#60463e]">
                  <Clock size={15} />
                  Order Status
                </h3>

                {selectedOrder.orderStatus === "Cancelled" ? (
                  <p className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-600">
                    This order has been cancelled.
                  </p>
                ) : (
                  <div className="flex items-start">
                    {TIMELINE_STATUSES.map((status, index) => {
                      const completed =
                        currentStatusIndex >= index &&
                        currentStatusIndex !== -1;

                      return (
                        <div
                          key={status}
                          className="flex flex-1 flex-col items-center"
                        >
                          <div className="flex w-full items-center">
                            <div
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] ${completed
                                ? "border-[#70483c] bg-[#70483c] text-white"
                                : "border-gray-300 bg-white text-gray-400"
                                }`}
                            >
                              {completed ? "✓" : index + 1}
                            </div>

                            {index !== TIMELINE_STATUSES.length - 1 && (
                              <div
                                className={`h-px w-full ${currentStatusIndex > index
                                  ? "bg-[#70483c]"
                                  : "bg-gray-200"
                                  }`}
                              />
                            )}
                          </div>

                          <p className="mt-2 text-center text-[9px] text-gray-500">
                            {status}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* UPDATE ORDER STATUS */}
              <section>
                <label className="mb-2 block text-xs font-medium text-[#60463e]">
                  Update Order Status
                </label>

                <select
                  value={selectedOrder.orderStatus || "Pending"}
                  disabled={updating}
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder._id,
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-[#e5d8d0] bg-white px-3 py-3 text-xs outline-none focus:border-[#70483c] disabled:opacity-60"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updating && (
                  <p className="mt-2 text-[10px] text-gray-500">
                    Updating order status...
                  </p>
                )}
              </section>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end border-t border-gray-100 p-4">
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-md bg-[#351511] px-5 py-2.5 text-xs text-white hover:bg-[#57251e]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}

export default Orders;