// src/routes/admin/OrderManager.jsx
import React, { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { adminRequest } from "../../lib/api";
import { useToast } from "../../context/ToastContext";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_OPTIONS = ["Processing", "Shipped", "Delivered"];

/* Animated Drawer Modal using Framer Motion */
function OrderDrawer({ open, onClose, order }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* overlay */}
          <motion.div
            className="fixed inset-0 bg-black/40 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* side panel */}
          <motion.aside
            className="fixed right-0 top-0 bottom-0 w-full md:w-[520px] bg-white z-50 shadow-lg overflow-auto"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="font-semibold">Order {order?.orderNumber}</div>
                <div>
                  <button
                    onClick={onClose}
                    className="px-2 py-1 border rounded"
                  >
                    Close
                  </button>
                </div>
              </div>

              {order ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="font-medium">Customer</div>
                      <div className="text-sm">
                        {order.userEmail || "Guest"}
                      </div>

                      <div className="mt-2 font-medium">Shipping</div>
                      <pre className="text-xs bg-gray-50 p-2 rounded">
                        {JSON.stringify(order.shippingAddress || {}, null, 2)}
                      </pre>
                    </div>

                    <div>
                      <div className="font-medium">Payment</div>
                      <div className="text-sm">
                        Status: {order.paymentStatus}
                      </div>
                      <div className="text-sm">
                        PaymentIntent: {order.paymentIntentId || "-"}
                      </div>

                      <div className="mt-3 font-medium">Fulfillment</div>
                      <div className="text-sm">{order.fulfillmentStatus}</div>
                    </div>
                  </div>

                  <div>
                    <div className="font-medium mb-2">Items</div>
                    <div className="space-y-2">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="p-2 border rounded">
                          <div className="font-semibold">{it.title}</div>
                          <div className="text-xs text-gray-600">
                            Qty: {it.qty} · Unit: ₹{it.unitPrice} · Subtotal: ₹
                            {it.qty * it.unitPrice}
                          </div>
                          {it.customization && (
                            <pre className="text-xs mt-2 bg-gray-50 p-2 rounded">
                              {JSON.stringify(it.customization, null, 2)}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-semibold">
                      Total ₹{order.totalAmount}
                    </div>
                  </div>
                </div>
              ) : (
                <div>Loading...</div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export default function OrderManager() {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const toast = useToast();

  // server-side paging state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");

  // selection & bulk state (we limit selection to current page for simplicity)
  const [selected, setSelected] = useState(new Set());
  const [selectAllPage, setSelectAllPage] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [updatingIds, setUpdatingIds] = useState(new Set());

  // drawer state
  const [drawerOrder, setDrawerOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function fetchPage() {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await adminRequest(() => getAccessTokenSilently(), {
        method: "get",
        url: `/admin/orders?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(
          q
        )}`,
      });
      setOrders(res.data.orders || []);
      setTotal(res.data.total || 0);
      // clear selection when page changes
      setSelected(new Set());
      setSelectAllPage(false);
    } catch (err) {
      console.error("fetch admin orders", err?.response?.data || err.message);
      toast.error("Could not load orders (check permissions)");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, getAccessTokenSilently, page, pageSize, q]);

  // page count
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  // selection helpers (only current page ids)
  function toggleSelect(id) {
    setSelected((prev) => {
      const c = new Set(prev);
      if (c.has(id)) c.delete(id);
      else c.add(id);
      return c;
    });
  }

  function toggleSelectAllOnPage() {
    if (selectAllPage) {
      setSelected(new Set());
      setSelectAllPage(false);
    } else {
      const allIds = (orders || []).map((o) => o._id);
      setSelected(new Set(allIds));
      setSelectAllPage(true);
    }
  }

  async function updateStatus(orderId, newStatus) {
    if (!orderId) return;
    setUpdatingIds((prev) => new Set(prev).add(orderId));
    try {
      const res = await adminRequest(() => getAccessTokenSilently(), {
        method: "put",
        url: `/admin/orders/${orderId}/status`,
        data: { status: newStatus },
      });
      // update orders on the page
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data : o)));
      toast.success("Order status updated");
    } catch (err) {
      console.error("update order status", err?.response?.data || err.message);
      toast.error("Failed to update status");
    } finally {
      setUpdatingIds((prev) => {
        const c = new Set(prev);
        c.delete(orderId);
        return c;
      });
    }
  }

  async function bulkMarkShipped() {
    if (selected.size === 0) return toast.info("Select orders to mark shipped");
    setBulkLoading(true);
    const ids = Array.from(selected);
    try {
      // parallel updates for speed
      await Promise.all(
        ids.map((id) =>
          adminRequest(() => getAccessTokenSilently(), {
            method: "put",
            url: `/admin/orders/${id}/status`,
            data: { status: "Shipped" },
          })
        )
      );
      toast.success("Selected orders marked as Shipped");
      // refresh current page
      fetchPage();
    } catch (err) {
      console.error("bulk update error", err?.response?.data || err.message);
      toast.error("Bulk update failed (see console)");
    } finally {
      setBulkLoading(false);
      setSelected(new Set());
      setSelectAllPage(false);
    }
  }

  function openDrawer(order) {
    setDrawerOrder(order);
    setDrawerOpen(true);
  }

  if (!isAuthenticated)
    return (
      <div className="bg-yellow-50 p-4 rounded">
        Sign in as admin to view orders.
      </div>
    );
  if (loading) return <div>Loading orders...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-medium">Orders (total: {total})</h3>
          <div className="text-xs text-gray-500">
            Server-side pagination, search & bulk actions
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search order # or email"
            className="border px-2 py-1 rounded"
          />
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="border px-2 py-1 rounded"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-3 rounded">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selectAllPage}
                onChange={toggleSelectAllOnPage}
              />{" "}
              Select page
            </label>

            <button
              onClick={bulkMarkShipped}
              disabled={bulkLoading}
              className="px-3 py-1 rounded border text-sm"
            >
              {bulkLoading ? "Processing..." : "Mark selected as Shipped"}
            </button>
          </div>

          <div className="text-sm text-gray-500">
            Page {page} / {pageCount}
          </div>
        </div>

        {(orders || []).length === 0 && (
          <div className="text-sm text-gray-600 p-4">
            No orders on this page.
          </div>
        )}

        <div className="grid gap-3">
          {(orders || []).map((o) => {
            const isSelected = selected.has(o._id);
            const isUpdating = updatingIds.has(o._id);
            return (
              <div
                key={o._id}
                className="p-3 rounded border flex items-start md:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(o._id)}
                  />
                  <div>
                    <div className="font-semibold">{o.orderNumber}</div>
                    <div className="text-xs text-gray-500">
                      {o.userEmail || "Guest"} ·{" "}
                      {new Date(o.createdAt).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-600 mt-2">
                      ₹{o.totalAmount} · {o.paymentStatus} ·{" "}
                      {o.fulfillmentStatus}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      value={o.fulfillmentStatus}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="border px-2 py-1 rounded"
                      disabled={isUpdating}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {isUpdating && (
                      <div className="text-xs text-gray-500">Updating...</div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openDrawer(o)}
                      className="px-3 py-1 border rounded text-sm"
                    >
                      View
                    </button>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          ?.writeText(
                            window.location.origin + `/orders/${o._id}`
                          )
                          .then(() => toast.info("Order link copied"))
                      }
                      className="px-2 py-1 border rounded text-sm"
                    >
                      Copy link
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* pagination controls */}
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-2 py-1 border rounded"
          >
            Prev
          </button>
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-2 py-1 border rounded ${
                page === i + 1 ? "bg-indigo-600 text-white" : ""
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            disabled={page >= pageCount}
            className="px-2 py-1 border rounded"
          >
            Next
          </button>
        </div>
      </div>

      {/* Drawer modal */}
      <OrderDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        order={drawerOrder}
      />
    </div>
  );
}
