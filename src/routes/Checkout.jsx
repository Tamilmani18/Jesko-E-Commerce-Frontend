// src/routes/Checkout.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

export default function CheckoutFallback() {
  const { state, dispatch } = useCart();
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  async function handlePay() {
    if (state.items.length === 0) return toast.error("Your cart is empty");
    setProcessing(true);
    // Simulate payment delay
    await new Promise((r) => setTimeout(r, 1200));
    setProcessing(false);
    toast.success("Payment successful (demo)");
    dispatch({ type: "CLEAR" });
    navigate("/payment-success");
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-xl">
        <h3 className="font-semibold mb-4">Shipping</h3>
        <div className="text-sm text-gray-600">
          (Demo) Shipping details would go here.
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl">
        <h3 className="font-semibold mb-4">Payment</h3>
        <div className="text-sm text-gray-600 mb-4">
          This demo simulates a payment flow. Replace with Stripe Elements +
          backend when ready.
        </div>
        <div className="flex gap-3">
          <button
            onClick={handlePay}
            className={`px-4 py-2 rounded ${
              processing ? "bg-gray-300" : "bg-indigo-600 text-white"
            }`}
            disabled={processing}
          >
            {processing ? "Processing..." : `Pay ₹${state.total || 0}`}
          </button>
        </div>
      </div>
    </div>
  );
}
