
import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";
import refreshAccessToken from "../../utils/refreshToken";

const countries = [
  "India",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Switzerland",
];

const emptyForm = {
  firstName: "",
  lastName: "",
  address: "",
  country: "India",
  mobile: "",
  city: "",
  state: "",
  pincode: "",
};

const inputClass =
  "mt-2 h-[40px] w-full border border-neutral-200 px-6 text-[12px] outline-none placeholder:text-neutral-400 focus:border-maroon";

const labelClass = "text-[10px]";
const errorClass = "mt-1 text-[10px] text-red-500";

const API_URL = "http://localhost:5000/user/addresses";

function SavedAddress({ profileData }) {
  const [addresses, setAddresses] = useState([]);

  const [form, setForm] = useState(() => ({
    ...emptyForm,
    firstName:
      profileData?.firstName ||
      profileData?.name?.split(" ")[0] ||
      "",
    lastName: profileData?.lastName || "",
    mobile: profileData?.mobile || "",
  }));

  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // API request with access-token refresh
  const apiRequest = async (url, options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please login again.");
    }

    const makeRequest = (accessToken) =>
      fetch(url, {
        ...options,
        credentials: "include",
        headers: {
          ...options.headers,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

    let response = await makeRequest(token);

    if (response.status === 401) {
      const newToken = await refreshAccessToken();

      if (!newToken) {
        throw new Error("Session expired. Please login again.");
      }

      response = await makeRequest(newToken);
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
          Object.values(data.errors || {})[0] ||
          "Something went wrong"
      );
    }

    return data;
  };

  // Fetch saved addresses
  const fetchAddresses = async () => {
    try {
      const data = await apiRequest(API_URL);
      setAddresses(data.addresses || []);
    } catch (error) {
      console.error("Fetch addresses error:", error);
      setMessage(error.message);
    }
  };

  useEffect(() => {
    const loadAddresses = async () => {
      setLoading(true);
      await fetchAddresses();
      setLoading(false);
    };

    loadAddresses();
  }, []);

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSaved(false);
    setMessage("");
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!form.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!form.country) {
      newErrors.country = "Please select a country";
    }

    if (!form.mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!form.state.trim()) {
      newErrors.state = "State is required";
    }

    if (!form.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
    }

    const digits = form.mobile.replace(/\D/g, "");

    if (
      form.mobile &&
      (digits.length < 7 || digits.length > 15)
    ) {
      newErrors.mobile = "Enter a valid mobile number";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Add or update address
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const addressData = {
      name: `${form.firstName.trim()} ${form.lastName.trim()}`,
      phone: form.mobile.trim(),
      addressLine: form.address.trim(),
      country: form.country,
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      addressType: "Home",
    };

    try {
      setLoading(true);
      setMessage("");

      if (editingId) {
        await apiRequest(`${API_URL}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(addressData),
        });
      } else {
        await apiRequest(API_URL, {
          method: "POST",
          body: JSON.stringify(addressData),
        });
      }

      await fetchAddresses();

      setForm(emptyForm);
      setErrors({});
      setEditingId(null);
      setSaved(true);
    } catch (error) {
      console.error("Save address error:", error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Edit address
  const handleEdit = (item) => {
    const nameParts = (item.name || "").split(" ");

    setForm({
      firstName: nameParts.shift() || "",
      lastName: nameParts.join(" "),
      address: item.addressLine || "",
      country: item.country || "India",
      mobile: item.phone || "",
      city: item.city || "",
      state: item.state || "",
      pincode: item.pincode || "",
    });

    setEditingId(item._id);
    setErrors({});
    setSaved(false);
    setMessage("");
  };

  // Delete address
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await apiRequest(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      await fetchAddresses();

      if (editingId === id) {
        setForm(emptyForm);
        setEditingId(null);
        setErrors({});
      }
    } catch (error) {
      console.error("Delete address error:", error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setErrors({});
    setSaved(false);
    setMessage("");
  };

  return (
    <div className="max-w-[540px]">

      {/* Saved Address List */}
      <div className="space-y-4">

        {loading && addresses.length === 0 && (
          <p className="text-[12px] text-neutral-500">
            Loading addresses...
          </p>
        )}

        {!loading && addresses.length === 0 && (
          <p className="text-[12px] text-neutral-500">
            No saved addresses yet.
          </p>
        )}

        {addresses.map((item) => (
          <div
            key={item._id}
            className="flex flex-col justify-between gap-4 border border-neutral-200 px-6 py-5 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="text-[12px] font-semibold">
                {item.name}
              </h3>

              <p className="mt-1 text-[11px] text-neutral-500">
                {item.addressLine}
              </p>

              <p className="mt-1 text-[11px] text-neutral-500">
                {item.city}, {item.state} - {item.pincode}
              </p>

              <p className="mt-1 text-[11px] text-neutral-500">
                {item.country}
              </p>

              <p className="mt-1 text-[11px] text-neutral-500">
                {item.phone}
              </p>
            </div>

            <div className="flex items-center gap-5 text-[11px]">
              <button
                type="button"
                onClick={() => handleEdit(item)}
                className="flex cursor-pointer items-center gap-1 hover:text-maroon"
              >
                <Pencil size={12} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="flex cursor-pointer items-center gap-1 text-red-500"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Address Form */}
      <h2 className="mb-6 mt-8 text-[12px] font-semibold">
        {editingId ? "Edit Address" : "Add New Address"}
      </h2>

      <form onSubmit={handleSubmit} noValidate>

        {/* First Name and Last Name */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="firstName">
              First Name
            </label>

            <input
              id="firstName"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="Ex. John"
              className={`${inputClass} ${
                errors.firstName ? "border-red-500" : ""
              }`}
            />

            {errors.firstName && (
              <p className={errorClass}>{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className={labelClass} htmlFor="lastName">
              Last Name
            </label>

            <input
              id="lastName"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Ex. Doe"
              className={`${inputClass} ${
                errors.lastName ? "border-red-500" : ""
              }`}
            />

            {errors.lastName && (
              <p className={errorClass}>{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="mt-5">
          <label className={labelClass} htmlFor="address">
            Address
          </label>

          <input
            id="address"
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Address"
            className={`${inputClass} ${
              errors.address ? "border-red-500" : ""
            }`}
          />

          {errors.address && (
            <p className={errorClass}>{errors.address}</p>
          )}
        </div>

        {/* Country */}
        <div className="mt-5">
          <label className={labelClass} htmlFor="country">
            Country
          </label>

          <select
            id="country"
            name="country"
            value={form.country}
            onChange={handleChange}
            className={`${inputClass} bg-white ${
              errors.country ? "border-red-500" : ""
            }`}
          >
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          {errors.country && (
            <p className={errorClass}>{errors.country}</p>
          )}
        </div>

        {/* City */}
        <div className="mt-5">
          <label className={labelClass} htmlFor="city">
            City
          </label>

          <input
            id="city"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Enter city"
            className={`${inputClass} ${
              errors.city ? "border-red-500" : ""
            }`}
          />

          {errors.city && (
            <p className={errorClass}>{errors.city}</p>
          )}
        </div>

        {/* State */}
        <div className="mt-5">
          <label className={labelClass} htmlFor="state">
            State
          </label>

          <input
            id="state"
            name="state"
            value={form.state}
            onChange={handleChange}
            placeholder="Enter state"
            className={`${inputClass} ${
              errors.state ? "border-red-500" : ""
            }`}
          />

          {errors.state && (
            <p className={errorClass}>{errors.state}</p>
          )}
        </div>

        {/* Pincode */}
        <div className="mt-5">
          <label className={labelClass} htmlFor="pincode">
            Pincode
          </label>

          <input
            id="pincode"
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Enter pincode"
            className={`${inputClass} ${
              errors.pincode ? "border-red-500" : ""
            }`}
          />

          {errors.pincode && (
            <p className={errorClass}>{errors.pincode}</p>
          )}
        </div>

        {/* Mobile */}
        <div className="mt-5">
          <label className={labelClass} htmlFor="mobile">
            Mobile
          </label>

          <input
            id="mobile"
            name="mobile"
            type="tel"
            inputMode="tel"
            value={form.mobile}
            onChange={handleChange}
            placeholder="+91 9876543213"
            className={`${inputClass} ${
              errors.mobile ? "border-red-500" : ""
            }`}
          />

          {errors.mobile && (
            <p className={errorClass}>{errors.mobile}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="mt-6 flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="h-[40px] min-w-[118px] cursor-pointer bg-maroon px-6 text-[12px] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : editingId
                ? "Update Address"
                : "Add Address"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="text-[12px] text-neutral-500 hover:text-black"
            >
              Cancel
            </button>
          )}

          {saved && (
            <span className="text-[12px] text-green-600">
              Saved successfully.
            </span>
          )}
        </div>

        {message && (
          <p className="mt-3 text-[12px] text-red-500">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}

export default SavedAddress;
