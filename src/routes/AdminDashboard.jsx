// src/routes/AdminDashboard.jsx
import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ProductManager from "./admin/ProductManager";
import OrderManager from "./admin/OrderManager";
import Settings from "./admin/Settings";
import AdminProtectedRoute from "../auth/AdminProtectedRoute";

function AdminHome() {
  return (
    <div className="bg-white p-6 rounded shadow">
      <h3 className="text-lg font-semibold">Welcome to Admin</h3>
      <div className="mt-2 text-sm text-gray-600">Quick links:</div>
      <div className="mt-3 flex gap-2">
        <Link to="/admin/products" className="px-3 py-2 rounded border">
          Products
        </Link>
        <Link to="/admin/orders" className="px-3 py-2 rounded border">
          Orders
        </Link>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminProtectedRoute>
      <AdminLayout>
        <Routes>
          <Route index element={<AdminHome />} />
          <Route path="products" element={<ProductManager />} />
          <Route path="orders" element={<OrderManager />} />
          <Route path="settings" element={<Settings />} />
        </Routes>
      </AdminLayout>
    </AdminProtectedRoute>
  );
}
