
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound, Mail, LogOut } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AccountMenu from "../components/account/AccountMenu";
import SavedAddress from "../components/account/SavedAddress";
import ChangePassword from "../components/account/ChangePassword";
import refreshAccessToken from "../utils/refreshToken";

const ACCOUNT_TABS = [
  "My Profile",
  "My Order",
  "Saved Address",
  "Change Password",
];

function Account() {
  const navigate = useNavigate();

  // Restore the previously selected tab after refresh
  const [tab, setTab] = useState(() => {
    const savedTab = sessionStorage.getItem("accountTab");

    return ACCOUNT_TABS.includes(savedTab)
      ? savedTab
      : "My Profile";
  });

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  });

  // Save selected tab whenever it changes
  useEffect(() => {
    sessionStorage.setItem("accountTab", tab);
  }, [tab]);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        let response = await fetch(
          "http://localhost:5000/user/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          const newToken = await refreshAccessToken();

          if (!newToken) {
            navigate("/login", { replace: true });
            return;
          }

          response = await fetch(
            "http://localhost:5000/user/profile",
            {
              headers: {
                Authorization: `Bearer ${newToken}`,
              },
            }
          );
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch profile"
          );
        }

        setUser(data.user);
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

      } catch (error) {
        console.error("Profile fetch error:", error);
      }
    };

    fetchProfile();
  }, [navigate]);

  const fullName =
    user.name ||
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ") ||
    "User";

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");

      await fetch("http://localhost:5000/user/logout", {
        method: "POST",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("accountTab");

      navigate("/login");

    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleTabSelect = (item) => {
    if (item === "Logout") {
      handleLogout();
    } else {
      setTab(item);
      sessionStorage.setItem("accountTab", item);
    }
  };

  return (
    <>
      <Navbar solid />

      <main className="bg-[#fdfbf6] text-black">
        <div className="bg-neutral-100 py-8 text-center">
          <h1 className="text-[20px] font-medium">
            My Account
          </h1>
        </div>

        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-12 md:grid-cols-[300px_minmax(0,1fr)] md:py-16">

          {/* Sidebar */}
          <AccountMenu
            active={tab}
            onSelect={handleTabSelect}
          />

          {/* Account Content */}
          <div className="md:px-6">

            {/* My Profile */}
            {tab === "My Profile" && (
              <div className="mx-auto max-w-[875px] overflow-hidden rounded-2xl bg-white shadow-lg">

                <div className="flex flex-col items-center bg-[#421812] px-6 py-10 text-[#fff4dc]">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#fff0d2] text-[#421812]">
                    <UserRound size={36} />
                  </div>

                  <h2 className="text-2xl font-semibold">
                    My Profile
                  </h2>

                  <p className="mt-2 text-sm text-[#d7bba8]">
                    Welcome to CHRONOS
                  </p>
                </div>

                <div className="space-y-6 px-6 py-9 md:px-8">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Full Name
                    </label>

                    <div className="flex h-14 items-center gap-4 rounded-lg bg-gray-50 px-4">
                      <UserRound
                        size={20}
                        className="text-[#421812]"
                      />

                      <span className="text-sm text-gray-700">
                        {fullName}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Email Address
                    </label>

                    <div className="flex h-14 items-center gap-4 rounded-lg bg-gray-50 px-4">
                      <Mail
                        size={20}
                        className="text-[#421812]"
                      />

                      <span className="text-sm text-gray-700">
                        {user.email || "No email available"}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#421812] text-sm font-semibold text-white transition hover:bg-[#5a241c]"
                  >
                    <LogOut size={19} />
                    Logout
                  </button>

                </div>
              </div>
            )}

            {/* My Orders */}
            {tab === "My Order" && (
              <div className="bg-white p-8">
                <h2 className="text-xl font-medium">
                  My Orders
                </h2>

                <p className="mt-3 text-sm text-gray-500">
                  Your orders will appear here.
                </p>
              </div>
            )}

            {/* Saved Address */}
            {tab === "Saved Address" && (
              <SavedAddress profileData={user} />
            )}

            {/* Change Password */}
            {tab === "Change Password" && (
              <ChangePassword />
            )}

          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Account;
