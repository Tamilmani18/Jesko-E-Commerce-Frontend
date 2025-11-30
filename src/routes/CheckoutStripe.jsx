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

function ShippingForm({ shipping, setShipping, onProceed, disabled }) {
  // simple validation state for UI
  const [touched, setTouched] = useState({});

  function isValid() {
    // basic validation: name, phone, address, city, pincode required
    return (
      shipping.name.trim() &&
      shipping.phone.trim() &&
      shipping.address.trim() &&
      shipping.city.trim() &&
      shipping.pincode.trim()
    );
  }

  function onFieldChange(k, v) {
    setShipping((s) => ({ ...s, [k]: v }));
  }

  return (
    <div className="bg-white p-6 rounded-xl">
      <h3 className="font-semibold mb-4">Shipping Details</h3>

      <div className="grid grid-cols-1 gap-2">
        <input
          className="border p-2 rounded"
          placeholder="Full name"
          value={shipping.name}
          onChange={(e) => onFieldChange("name", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
        />
        {touched.name && !shipping.name.trim() && (
          <div className="text-xs text-red-600">Name is required</div>
        )}

        <input
          className="border p-2 rounded"
          placeholder="Phone number"
          value={shipping.phone}
          onChange={(e) => onFieldChange("phone", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
        />
        {touched.phone && !shipping.phone.trim() && (
          <div className="text-xs text-red-600">Phone is required</div>
        )}

        <input
          className="border p-2 rounded"
          placeholder="Address (street / house no.)"
          value={shipping.address}
          onChange={(e) => onFieldChange("address", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, address: true }))}
        />
        {touched.address && !shipping.address.trim() && (
          <div className="text-xs text-red-600">Address is required</div>
        )}

        <input
          className="border p-2 rounded"
          placeholder="City"
          value={shipping.city}
          onChange={(e) => onFieldChange("city", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, city: true }))}
        />
        {touched.city && !shipping.city.trim() && (
          <div className="text-xs text-red-600">City is required</div>
        )}

        <input
          className="border p-2 rounded"
          placeholder="Pincode / ZIP"
          value={shipping.pincode}
          onChange={(e) => onFieldChange("pincode", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, pincode: true }))}
        />
        {touched.pincode && !shipping.pincode.trim() && (
          <div className="text-xs text-red-600">Pincode is required</div>
        )}

        <div className="flex gap-2 mt-3">
          <button
            onClick={onProceed}
            disabled={!isValid() || disabled}
            className={`px-4 py-2 rounded ${
              !isValid() || disabled
                ? "bg-gray-300"
                : "bg-indigo-600 text-white"
            }`}
          >
            {disabled ? "Processing..." : "Proceed to payment"}
          </button>
          <button
            onClick={() =>
              setShipping({
                name: "",
                phone: "",
                address: "",
                city: "",
                pincode: "",
              })
            }
            className="px-4 py-2 rounded border"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutStripeWrapper() {
  const { state } = useCart();
  const [clientSecret, setClientSecret] = useState(null);
  const [error, setError] = useState(null);
  const [stage, setStage] = useState("shipping"); // shipping -> payment -> done
  const toast = useToast();

  // shipping form state
  const [shipping, setShipping] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  // disable button while creating order/pi
  const [processingInit, setProcessingInit] = useState(false);

  // if cart empty show error quickly
  useEffect(() => {
    if (!state.items || state.items.length === 0) {
      setError("Your cart is empty");
    }
  }, [state.items]);

  async function handleProceedToPayment() {
    // validate basic shipping
    if (
      !shipping.name.trim() ||
      !shipping.phone.trim() ||
      !shipping.address.trim() ||
      !shipping.city.trim() ||
      !shipping.pincode.trim()
    ) {
      toast.error("Please fill all shipping fields");
      return;
    }

    setProcessingInit(true);
    setError(null);

    try {
      // 1) create order on backend with shippingAddress
      const orderRes = await api.post("/orders", {
        items: state.items,
        shippingAddress: shipping,
      });

      const order = orderRes.data;
      if (!order || !order._id) {
        throw new Error("Order creation failed");
      }

      // store order id in sessionStorage for success page
      try {
        sessionStorage.setItem("jesko_order_id", order._id);
      } catch (e) {
        console.warn("sessionStorage unavailable", e);
      }

      // 2) request PaymentIntent including orderId in metadata
      const piRes = await api.post("/create-payment-intent", {
        items: state.items,
        metadata: { orderId: order._id },
      });

      const clientSecret = piRes.data.clientSecret;
      if (!clientSecret) throw new Error("No client secret returned");

      setClientSecret(clientSecret);
      setStage("payment");
    } catch (err) {
      console.error(
        "checkout init error",
        err?.response?.data || err.message || err
      );
      toast.error("Could not start payment. See console for details.");
      setError("Could not initiate payment");
    } finally {
      setProcessingInit(false);
    }
  }

  if (error) return <div className="bg-red-50 p-4 rounded">{error}</div>;
  if (!state.items || state.items.length === 0)
    return <div className="bg-yellow-50 p-4 rounded">Your cart is empty.</div>;

  const pk = import.meta.env.VITE_STRIPE_PK;
  const stripePromise = pk ? loadStripe(pk) : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* LEFT: Shipping form OR Payment Element */}
      <div>
        {stage === "shipping" && (
          <ShippingForm
            shipping={shipping}
            setShipping={setShipping}
            onProceed={handleProceedToPayment}
            disabled={processingInit}
          />
        )}

        {stage === "payment" && (
          <>
            {!stripePromise && (
              <div className="bg-red-50 p-4 rounded mb-4">
                Stripe publishable key not configured.
              </div>
            )}
            {stripePromise ? (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm shipping={shipping} />
              </Elements>
            ) : (
              <div className="bg-yellow-50 p-4 rounded">
                Payment not available.
              </div>
            )}
          </>
        )}
      </div>

      {/* RIGHT: Order summary */}
      <div className="bg-white p-6 rounded-xl">
        <h3 className="font-semibold mb-4">Order Summary</h3>

        <div className="text-sm text-gray-600 mb-4">
          {state.items.map((it) => (
            <div key={it.key} className="mb-2">
              {it.title} × {it.qty} — ₹{it.price * it.qty}
            </div>
          ))}
        </div>

        <div className="text-lg font-semibold mb-4">Total ₹{state.total}</div>

        {stage === "shipping" && (
          <div className="text-sm text-gray-600">
            Fill shipping details and proceed to payment.
          </div>
        )}

        {stage === "payment" && (
          <div className="text-sm text-gray-600">
            You are paying for this order. The payment page will open on the
            left.
          </div>
        )}
      </div>
    </div>
  );
}

/* Inner Checkout form inside Stripe Elements */
function CheckoutForm({ shipping }) {
  const stripe = useStripe();
  const elements = useElements();
  const { state, dispatch } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!stripe || !elements) {
      toast.error("Stripe is not ready yet");
      return;
    }

    setLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-success`,
      },
      redirect: "if_required",
    });

    setLoading(false);
    if (error) {
      toast.error(error.message || "Payment failed");
    } else {
      // Payment succeeded (or redirect started)
      toast.success("Payment processed. Thank you!");
      dispatch({ type: "CLEAR" });
      navigate("/payment-success");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl space-y-4">
      <h3 className="font-semibold">Payment</h3>
      {/* Show a compact shipping summary */}
      <div className="text-sm text-gray-700">
        <div className="font-medium">Shipping to</div>
        <div>{shipping.name}</div>
        <div>{shipping.address}</div>
        <div>
          {shipping.city} · {shipping.pincode}
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Phone: {shipping.phone}
        </div>
      </div>

      <div className="mt-3">
        <PaymentElement />
      </div>

      <div className="flex items-center gap-3">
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
    </form>
  );
}
