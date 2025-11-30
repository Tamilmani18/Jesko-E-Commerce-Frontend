// src/routes/OrderDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await api.get(`/orders/${id}`);
        if (mounted) setOrder(res.data);
      } catch (err) {
        console.error(
          "Failed to fetch order",
          err?.response?.data || err.message
        );
        toast.error("Could not load order");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id, toast]);

  if (loading) return <div className="p-6">Loading order...</div>;
  if (!order) return <div className="p-6">Order not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="bg-white p-4 rounded shadow">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold">Order {order.orderNumber}</div>
            <div className="text-xs text-gray-500">
              Placed: {new Date(order.createdAt).toLocaleString()}
            </div>
          </div>
          <div className="text-right">
            <div className="font-semibold">₹{order.totalAmount}</div>
            <div className="text-sm text-gray-600">
              {order.paymentStatus} · {order.fulfillmentStatus}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <div className="font-medium mb-2">Items</div>
        <div className="space-y-2">
          {order.items.map((it, idx) => (
            <div key={idx} className="p-2 border rounded">
              <div className="font-semibold">
                {it.title} × {it.qty}
              </div>
              <div className="text-xs text-gray-600">
                Unit: ₹{it.unitPrice} · Subtotal: ₹{it.unitPrice * it.qty}
              </div>
              {it.customization && (
                <pre className="mt-2 text-xs bg-gray-50 p-2 rounded">
                  {JSON.stringify(it.customization, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <div className="font-medium">Shipping</div>
        <pre className="text-xs mt-2 bg-gray-50 p-2 rounded">
          {JSON.stringify(order.shippingAddress || {}, null, 2)}
        </pre>
      </div>
    </div>
  );
}
