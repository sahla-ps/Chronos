
import { createBrowserRouter, RouterProvider } from "react-router-dom";

//lenis smooth scrolling
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

//toastify
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Layout from "./components/Layout";
import Home from "./pages/Home";
import Collections from "./pages/Collections";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Account from "./pages/Account"
import Error from "./pages/Error"
import FAQ from "./pages/FAQ";

import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";


const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/collections", element: <Collections /> },
      { path: "/product/:id", element: <ProductDetails /> },
      { path: "/account", element: <Account /> },
      { path: "/profile", element: <Account /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/wishlist", element: <Wishlist /> },
      { path: "/signup", element: <Signup /> },
      { path: "/login", element: <Login /> },
      { path: "*", element: <Error /> },
      { path: "/faq", element: <FAQ /> },

    ],
  },
]);

function App() {
  return (
    <ReactLenis root>
      <ToastContainer position="top-right" autoClose={2000} />
      <CartProvider>
        <WishlistProvider>
          <RouterProvider router={router} />
        </WishlistProvider>
      </CartProvider>
    </ReactLenis>
  );
}


export default App;


