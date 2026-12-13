import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";

const CartContext = createContext(null);

const API_URL = "http://localhost:5000/cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Get cart items from backend
  const fetchCart = async () => {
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
        setItems(
          data.items.map((item) => ({
            id: item.productId,
            name: item.name,
            price: item.price,
            image: item.image,
            qty: item.qty,
          }))
        );
      }
    } catch (error) {
      console.error("Fetch cart error:", error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Add product to cart

  const addItem = async (product, qty = 1, openDrawer = true) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please login first!");
        return false;
      }

      const response = await fetch(`${API_URL}/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          qty,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Unable to add product");
        return false;
      }

      await fetchCart();

      if (openDrawer) setIsOpen(true);

      return true;

    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Something went wrong. Please try again.");
      return false;
    }
  };


  // Update product quantity
  const changeQty = async (id, qty) => {
    if (qty < 1) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/quantity`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({
          productId: id,
          qty,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        await fetchCart();
      } else {
        alert(data.message || "Unable to update quantity");
      }
    } catch (error) {
      console.error("Update quantity error:", error);
    }
  };

  // Remove product from cart
  const removeItem = async (id) => {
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
        await fetchCart();
      } else {
        alert(data.message || "Unable to remove product");
      }
    } catch (error) {
      console.error("Remove cart item error:", error);
    }
  };

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const clearCart = () => {
    setItems([]);
  };

  const value = {
    items,
    count,
    subtotal,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    changeQty,
    removeItem,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}