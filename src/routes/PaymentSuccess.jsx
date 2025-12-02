// src/routes/PaymentSuccess.jsx
import React, { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Link, useLocation } from "react-router-dom";

function getQueryParam(search, key) {
  return new URLSearchParams(search).get(key);
}

export default function PaymentSuccess() {
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [debug, setDebug] = useState({ steps: [] });
  const toast = useToast();
  const location = useLocation();
  const resolvedRef = useRef(false); // guard to avoid re-resolving after success

  function pushDebug(entry) {
    setDebug((d) => ({ steps: [...d.steps, entry] }));
    console.info("[PaymentSuccess debug]", entry);
  }

  useEffect(() => {
    let mounted = true;

    async function fetchOrderById(id) {
      pushDebug({ action: "fetchOrderById", id });
      const res = await api.get(`/orders/${encodeURIComponent(id)}`);
      pushDebug({
        action: "fetchOrderByIdResponse",
        id,
        status: res.status,
        data: res.data,
      });
      return res.data;
    }

    async function fetchPaymentIntent(piId) {
      pushDebug({ action: "fetchPaymentIntent", piId });
      const res = await api.get(`/payment-intent/${encodeURIComponent(piId)}`);
      pushDebug({
        action: "fetchPaymentIntentResponse",
        piId,
        status: res.status,
        data: res.data,
      });
      return res.data;
    }

    async function load() {
      // if we've already resolved an order earlier, don't run again
      if (resolvedRef.current) {
        pushDebug({ action: "skipLoadAlreadyResolved" });
        return;
      }

      setLoading(true);
      setError(null);
      pushDebug({ action: "start", locationSearch: location.search });

      try {
        // 1) check orderId query param first
        const orderIdParam = getQueryParam(location.search, "orderId");
        pushDebug({ action: "orderIdParam", value: orderIdParam });
        if (orderIdParam) {
          const ord = await fetchOrderById(orderIdParam);
          if (!mounted) return;
          setOrder(ord);
          resolvedRef.current = true;
          try {
            sessionStorage.removeItem("jesko_order_id");
          } catch (e) {}
          setLoading(false);
          return;
        }

        // 2) sessionStorage fallback
        let storedId = null;
        try {
          storedId = sessionStorage.getItem("jesko_order_id");
        } catch (e) {
          pushDebug({ action: "sessionGetError", message: e.message });
        }
        pushDebug({ action: "sessionStorage", value: storedId });
        if (storedId) {
          const ord = await fetchOrderById(storedId);
          if (!mounted) return;
          setOrder(ord);
          resolvedRef.current = true;
          try {
            sessionStorage.removeItem("jesko_order_id");
          } catch (e) {}
          setLoading(false);
          return;
        }

        // 3) payment_intent fallback
        const paymentIntentParam =
          getQueryParam(location.search, "payment_intent") ||
          getQueryParam(location.search, "payment_intent_client_secret");
        pushDebug({ action: "paymentIntentParam", value: paymentIntentParam });
        if (paymentIntentParam) {
          let piId = paymentIntentParam;
          if (
            paymentIntentParam.includes("_secret_") &&
            paymentIntentParam.startsWith("pi_")
          ) {
            piId = paymentIntentParam.split("_secret_")[0];
          }
          const pi = await fetchPaymentIntent(piId);
          const orderIdFromMeta =
            pi?.metadata?.orderId ||
            pi?.metadata?.order_id ||
            pi?.metadata?.order ||
            null;
          pushDebug({ action: "orderIdFromMeta", orderIdFromMeta });
          if (orderIdFromMeta) {
            const ord = await fetchOrderById(orderIdFromMeta);
            if (!mounted) return;
            setOrder(ord);
            resolvedRef.current = true;
            try {
              sessionStorage.removeItem("jesko_order_id");
            } catch (e) {}
            setLoading(false);
            return;
          }
        }

        setError("No order information available.");
      } catch (err) {
        const msg = err?.response?.data?.error || err?.message || String(err);
        pushDebug({ action: "error", message: msg });
        setError(msg);
        toast.error("Could not load order details");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [location.search, toast]);

  if (loading)
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-white p-6 rounded shadow text-center">
          <div className="text-lg font-semibold">Payment successful</div>
          <div className="text-sm text-gray-600 mt-2">
            Loading order details…
          </div>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-white p-6 rounded shadow text-center">
          <div className="text-2xl font-semibold">Payment successful</div>
          <div className="mt-3 text-gray-600">
            Thank you! Your payment went through.
          </div>

          <div className="mt-4 p-4 bg-red-50 border rounded text-red-700">
            Could not load order details: <strong>{error}</strong>
          </div>

          <div className="mt-6 flex justify-center gap-3">
            <Link to="/products" className="px-4 py-2 rounded border">
              Back to shop
            </Link>
            <Link
              to="/orders"
              className="px-4 py-2 rounded bg-indigo-600 text-white"
            >
              My Orders
            </Link>
          </div>

          <div className="mt-6 text-left text-xs text-gray-600">
            <div className="font-medium mb-1">
              Debug log (copy this and paste in the chat if you need help):
            </div>
            <pre className="bg-gray-50 p-3 rounded max-h-56 overflow-auto text-xs">
              {JSON.stringify(debug, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded shadow text-center mb-6">
        <div className="text-2xl font-semibold">Payment successful</div>
        <div className="mt-2 text-gray-600">
          Thank you! Your order is received and will be processed soon.
        </div>
        <div className="mt-4 text-sm text-gray-500">
          Order number:{" "}
          <span className="font-medium">{order.orderNumber || order._id}</span>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow">
        <h3 className="font-semibold mb-2">Order summary</h3>
        <div className="text-sm text-gray-700 space-y-2">
          {order.items && order.items.length > 0 ? (
            order.items.map((it, idx) => (
              <div key={idx} className="flex justify-between border-b pb-2">
                <div>
                  <div className="font-medium">{it.title}</div>
                  {it.customization && (
                    <div className="text-xs text-gray-500 mt-1">
                      Customization: {JSON.stringify(it.customization)}
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mt-1">
                    Qty: {it.qty}
                  </div>
                </div>
                <div className="font-medium">
                  ₹{Number(it.unitPrice || 0) * Number(it.qty || 1)}
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-gray-500">No items recorded.</div>
          )}
        </div>

        <div className="mt-4 text-right">
          <div className="text-lg font-semibold">
            Total ₹{order.totalAmount}
          </div>
        </div>

        <div className="mt-6 flex justify-between">
          <Link to="/products" className="px-4 py-2 rounded border">
            Continue shopping
          </Link>
          <Link
            to="/orders"
            className="px-4 py-2 rounded bg-indigo-600 text-white"
          >
            View all orders
          </Link>
        </div>

        <div className="mt-6 text-left text-xs text-gray-600">
          <div className="font-medium mb-1">
            Debug log (copy this and paste in the chat if you need help):
          </div>
          <pre className="bg-gray-50 p-3 rounded max-h-56 overflow-auto text-xs">
            {JSON.stringify(debug, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
