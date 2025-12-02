// src/routes/CheckoutStripe.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function CheckoutStripeWrapper() {
  const { state } = useCart();
  const [clientSecret, setClientSecret] = useState(null);
  const [error, setError] = useState(null);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    async function initPayment() {
      if (!state.items || state.items.length === 0) {
        setError("Cart is empty");
        return;
      }
      try {
        // 1) create order on backend
        const orderRes = await api.post("/orders", {
          items: state.items,
        });
        const order = orderRes.data;
        if (!order || !order._id) {
          throw new Error("Order creation failed");
        }

        // Store order id in sessionStorage so success page can fetch it later
        try {
          sessionStorage.setItem("jesko_order_id", order._id);
        } catch (e) {
          console.warn("sessionStorage unavailable", e);
        }

        // 2) request PaymentIntent, include orderId in metadata
        const piRes = await api.post("/create-payment-intent", {
          items: state.items,
          metadata: { orderId: order._id },
        });
        if (mounted) setClientSecret(piRes.data.clientSecret);
      } catch (err) {
        console.error(
          "checkout init error",
          err?.response?.data || err.message || err
        );
        toast.error("Could not start payment. See console for details.");
        setError("Could not initiate payment");
      }
    }

    initPayment();
    return () => {
      mounted = false;
    };
  }, [state.items, toast]);

  if (error) return <div className="bg-red-50 p-4 rounded">{error}</div>;
  if (!clientSecret) return <div>Preparing payment...</div>;

  const pk = import.meta.env.VITE_STRIPE_PK;
  const stripePromise = loadStripe(pk);

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <CheckoutForm />
    </Elements>
  );
}

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const { state, dispatch } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);

    // Build return_url with order id (guarantee for payment-success page)
    let storedOrderId = null;
    try {
      storedOrderId = sessionStorage.getItem("jesko_order_id");
    } catch (e) {
      console.warn("sessionStorage read failed", e);
    }
    const returnUrl = `${window.location.origin}/payment-success${
      storedOrderId ? `?orderId=${encodeURIComponent(storedOrderId)}` : ""
    }`;

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // ensure orderId present in redirect URL
        return_url: returnUrl,
      },
      redirect: "if_required",
    });

    setLoading(false);
    if (error) {
      toast.error(error.message || "Payment failed");
    } else {
      toast.success("Payment processed. Thank you!");
      dispatch({ type: "CLEAR" });
      navigate("/payment-success");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      <div className="bg-white p-6 rounded-xl">
        <h3 className="font-semibold mb-4">Payment</h3>
        <div className="mb-4">
          <PaymentElement />
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={!stripe || loading}
            className={`px-4 py-2 rounded ${
              loading ? "bg-gray-300" : "bg-indigo-600 text-white"
            }`}
          >
            {loading ? "Processing..." : `Pay ₹${state.total || 0}`}
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl">
        <h3 className="font-semibold mb-4">Order Summary</h3>
        <div className="text-sm text-gray-600 mb-4">
          {state.items.map((it) => (
            <div key={it.key} className="mb-2">
              {it.title} × {it.qty} — ₹
              {(it.unitPrice || it.price || 0) * it.qty}
            </div>
          ))}
        </div>
        <div className="text-lg font-semibold">Total ₹{state.total}</div>
      </div>
    </form>
  );
}
