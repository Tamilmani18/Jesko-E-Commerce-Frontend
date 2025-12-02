import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./routes/Home";
import Products from "./routes/Products";
import ProductDetail from "./routes/ProductDetail";
import Cart from "./routes/Cart";
import CheckoutStripeWrapper from "./routes/CheckoutStripe";
import Admin from "./routes/Admin";
import NotFound from "./routes/NotFound";
import AdminDashboard from "./routes/AdminDashboard";
import Profile from "./routes/Profile";
import PaymentSuccess from "./routes/PaymentSuccess";
import OrderDetails from "./routes/OrderDetails";
import ProductSearch from "./routes/ProductSearch";
import Orders from "./routes/Orders";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      <Header />
      <main className="max-w-6xl mx-auto p-6 flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<CheckoutStripeWrapper />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/search" element={<ProductSearch />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
