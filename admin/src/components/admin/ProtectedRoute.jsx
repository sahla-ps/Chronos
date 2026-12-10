import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const [isVerified, setIsVerified] = useState(null);

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setIsVerified(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/user/admin/verify",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          }
        );

        setIsVerified(response.ok);
      } catch (error) {
        setIsVerified(false);
      }
    };

    verifyAdmin();
  }, []);

  if (isVerified === null) {
    return <p>Verifying admin...</p>;
  }

  return isVerified ? children : <Navigate to="/admin/login" replace />;
}

export default ProtectedRoute;