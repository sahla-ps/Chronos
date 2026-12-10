
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/user/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Admin login failed");
      }

      // Store the admin access token
      localStorage.setItem("adminToken", data.token);

      // Navigate to dashboard
      navigate("/admin/dashboard");
    } catch (error) {
      setError(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f4ee] px-4">
      <div className="w-full max-w-[438px] bg-white px-10 py-11 shadow-lg">
        <div className="mb-9 text-center">
          <h1 className="text-[29px] font-medium tracking-[5px] text-[#451b17]">
            CHRONOS
          </h1>

          <p className="mt-1 text-[10px] tracking-[4px] text-gray-400">
            ADMINISTRATION
          </p>

          <h2 className="mt-8 font-serif text-xl text-[#451b17]">
            Admin Login
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Welcome back! Please login to your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-xs text-[#451b17]">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              required
              className="w-full border border-gray-200 bg-[#f8faff] px-3 py-3 text-sm outline-none focus:border-[#451b17]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-[#451b17]">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              className="w-full border border-gray-200 bg-[#f8faff] px-3 py-3 text-sm outline-none focus:border-[#451b17]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#451b17] py-3.5 text-xs font-medium text-white transition hover:bg-[#603027] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
