

const refreshAccessToken = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/user/refresh",
      {
        method: "POST",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }

    localStorage.setItem("token", data.token);

    return data.token;
  } catch (error) {
    console.error("Token refresh failed:", error);
    return null;
  }
};

export default refreshAccessToken;