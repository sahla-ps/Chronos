
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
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

    setMessage("");
  };

  // Frontend validation
  const validateForm = () => {
    const newErrors = {};

    const trimmedName = form.name.trim();
    const normalizedEmail = form.email.trim().toLowerCase();

    if (!trimmedName) {
      newErrors.name = "Full name is required";
    } else if (trimmedName.length < 2) {
      newErrors.name = "Name must contain at least 2 characters";
    } else if (trimmedName.length > 50) {
      newErrors.name = "Name cannot exceed 50 characters";
    } else if (
      !/^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u.test(trimmedName)
    ) {
      newErrors.name = "Please enter a valid name";
    }

    if (!normalizedEmail) {
      newErrors.email = "Email address is required";
    } else if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 8) {
      newErrors.password = "Minimum 8 characters required";
    } else if (form.password.length > 72) {
      newErrors.password = "Password cannot exceed 72 characters";
    } else if (!/[A-Z]/.test(form.password)) {
      newErrors.password = "Include at least one uppercase letter";
    } else if (!/[a-z]/.test(form.password)) {
      newErrors.password = "Include at least one lowercase letter";
    } else if (!/[0-9]/.test(form.password)) {
      newErrors.password = "Include at least one number";
    } else if (!/[^A-Za-z0-9]/.test(form.password)) {
      newErrors.password = "Include at least one special character";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit signup form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Send signup details to backend
      const response = await fetch(
        "http://localhost:5000/user/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
            confirmPassword: form.confirmPassword,
          }),
        }
      );

      // Receive backend response
      const data = await response.json();

      // Handle backend errors
      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setMessage(
            data.message || "Unable to create your account."
          );
        }
        return;
      }

      // Check JWT token
      if (!data.token || !data.user) {
        setMessage(
          "Account created, but authentication failed."
        );
        return;
      }

      // Store JWT token
      localStorage.setItem("token", data.token);

      // Store user information
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect to Home page
      navigate("/");

    } catch (error) {
      console.error("Signup request failed:", error);

      setMessage(
        "Unable to connect to the server. Please try again later."
      );

    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-[42px] w-full rounded-[4px] bg-neutral-100 px-4 text-[12px] outline-none transition-colors focus:ring-1 focus:ring-maroon";

  const errorClass = "mt-1 text-[10px] text-red-500";

  return (
    <>
      <Navbar solid />

      <main className="flex min-h-[600px] flex-col items-center px-5 py-16 md:py-20">
        <div className="w-full max-w-[350px]">

          {/* Heading */}
          <div className="mb-9 text-center">
            <h1 className="font-display text-[26px]">
              Create Account
            </h1>

            <p className="mt-1 text-[11px] text-neutral-500">
              Join our exclusive community of collectors
            </p>
          </div>

          {/* Signup Form */}
          <form onSubmit={handleSubmit} noValidate>

            {/* Name */}
            <div className="mb-4">
              <label
                htmlFor="name"
                className="mb-2 block text-[10px]"
              >
                Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Full Name"
                className={`${inputClass} ${
                  errors.name ? "border border-red-500" : ""
                }`}
              />

              {errors.name && (
                <p className={errorClass}>{errors.name}</p>
              )}
            </div>

            {/* Email */}
            <div className="mb-4">
              <label
                htmlFor="email"
                className="mb-2 block text-[10px]"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email address"
                className={`${inputClass} ${
                  errors.email ? "border border-red-500" : ""
                }`}
              />

              {errors.email && (
                <p className={errorClass}>{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="mb-4">
              <label
                htmlFor="password"
                className="mb-2 block text-[10px]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  className={`${inputClass} pr-11 ${
                    errors.password ? "border border-red-500" : ""
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className={errorClass}>{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="mb-6">
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-[10px]"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className={`${inputClass} pr-11 ${
                    errors.confirmPassword
                      ? "border border-red-500"
                      : ""
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-600"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className={errorClass}>
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="h-[42px] w-full cursor-pointer rounded-[4px] bg-maroon text-[12px] font-medium text-cream transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Sign up"}
            </button>

            {/* Error Message */}
            {message && (
              <p className="mt-3 text-center text-[11px] text-red-500">
                {message}
              </p>
            )}
          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-[11px] text-neutral-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="ml-1 text-red-600 hover:underline"
            >
              Sign in now
            </Link>
          </p>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Signup;
