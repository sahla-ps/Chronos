
import { createContext, useContext, useState, useEffect } from "react";
import { products } from "../data/products";
import { toast } from "react-toastify";

const WishlistContext = createContext(null);

const API_URL = "http://localhost:5000/wishlist";

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);

  // Get wishlist from backend
  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(`${API_URL}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok) {
        setIds(data.items.map((item) => item.productId));
      }
    } catch (error) {
      console.error("Fetch wishlist error:", error);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // Add or remove product from wishlist


  const toggle = async (productOrId) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please login first!");
        return false;
      }

      // Supports both CollectionCard (ID) and home ProductCard (object)
      const product =
        typeof productOrId === "object"
          ? productOrId
          : products.find((p) => p.id === productOrId);

      if (!product) {
        toast.error("Product not found");
        return false;
      }

      const response = await fetch(`${API_URL}/toggle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({
          productId: product.id,
          name: product.name,
          price:
            typeof product.price === "number"
              ? product.price
              : Number(String(product.price).replace(/[^0-9.]/g, "")),
          image: product.image,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Unable to update wishlist");
        return false;
      }

      setIds(data.items.map((item) => item.productId));

      return true;

    } catch (error) {
      console.error("Toggle wishlist error:", error);
      toast.error("Something went wrong. Please try again.");
      return false;
    }
  };



  // Remove product from wishlist
  const remove = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok) {
        setIds(data.items.map((item) => item.productId));
      } else {
        alert(data.message || "Unable to remove product");
      }
    } catch (error) {
      console.error("Remove wishlist error:", error);
    }
  };

  const isLiked = (id) => ids.includes(id);

  const value = {
    ids,
    count: ids.length,
    toggle,
    remove,
    isLiked,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
