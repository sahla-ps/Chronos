
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Layout from "./components/admin/Layout";
import Dashboard from "./pages/admin/Dashboard";
import AdminLogin from "./pages/admin/AdminLogin";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import Products from "./pages/admin/Products";
import AddProduct from "./pages/admin/AddProduct";
import Category from "./pages/admin/Category";
import CategoryForm from "./pages/admin/CategoryForm";
import Brand from "./pages/admin/Brand";
import BrandForm from "./pages/admin/BrandForm";
import Orders from "./pages/admin/Orders";

function App() {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        theme="light"
      />

      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          <Route path="products" element={<Products />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="products/:id/edit" element={<AddProduct />} />

          <Route path="categories" element={<Category />} />
          <Route path="categories/add" element={<CategoryForm />} />
          <Route path="categories/edit/:id" element={<CategoryForm />} />

          <Route path="brands" element={<Brand />} />
          <Route path="brands/add" element={<BrandForm />} />
          <Route path="brands/edit/:id" element={<BrandForm />} />

          <Route path="orders" element={<Orders />} />
        </Route>

        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
