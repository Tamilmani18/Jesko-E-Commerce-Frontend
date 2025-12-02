// src/routes/ProductDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { SAMPLE_PRODUCTS } from "./_data";
import { useToast } from "../context/ToastContext";
import { useCart } from "../context/CartContext";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
  timeout: 7000,
});

/**
 * Helper: build a default customization object from a customizationSchema
 * Schema shape (example):
 * { text: { type: 'text', label: 'Text', default: 'Your Name' }, fontFamily: { ... } }
 */
function buildDefaultsFromSchema(schema = {}) {
  const out = {};
  for (const key of Object.keys(schema || {})) {
    const def = schema[key]?.default;
    out[key] = def !== undefined ? def : "";
  }
  return out;
}

/**
 * Very small UI for rendering a single customization field based on schema type
 */
function CustomField({ name, field, value, onChange }) {
  const t = field.type || "text";
  if (t === "color") {
    return (
      <label className="block text-sm">
        <div className="text-xs text-gray-600 mb-1">{field.label || name}</div>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          className="w-20 h-8 p-0 border rounded"
        />
      </label>
    );
  }

  if (t === "select") {
    return (
      <label className="block text-sm">
        <div className="text-xs text-gray-600 mb-1">{field.label || name}</div>
        <select
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          className="border p-2 rounded w-full"
        >
          {(field.options || []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (t === "range") {
    const min = field.min ?? 0;
    const max = field.max ?? 100;
    return (
      <label className="block text-sm">
        <div className="flex justify-between items-center text-xs text-gray-600 mb-1">
          <span>{field.label || name}</span>
          <span className="font-medium">{value}</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(name, Number(e.target.value))}
        />
      </label>
    );
  }

  // default -> text
  return (
    <label className="block text-sm">
      <div className="text-xs text-gray-600 mb-1">{field.label || name}</div>
      <input
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        className="border p-2 rounded w-full"
      />
    </label>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const { dispatch } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // customization state (if product is customizable)
  const [custom, setCustom] = useState({});
  // qty support
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    async function load() {
      try {
        // try API by slug
        const res = await api.get(`/products/${encodeURIComponent(slug)}`);
        if (!mounted) return;
        setProduct(res.data);
        const defaults = buildDefaultsFromSchema(res.data.customizationSchema);
        setCustom(defaults);
        console.info(
          "[ProductDetail] loaded from API",
          res.data?.slug || res.data?._id
        );
      } catch (err) {
        console.warn(
          "[ProductDetail] API fetch failed, falling back to SAMPLE_PRODUCTS:",
          err?.message || err
        );
        const bySlug = SAMPLE_PRODUCTS.find((p) => p.slug === slug);
        const byId = SAMPLE_PRODUCTS.find(
          (p) => p._id === slug || p.id === slug
        );
        const found = bySlug || byId;
        if (found) {
          if (mounted) {
            setProduct(found);
            setCustom(buildDefaultsFromSchema(found.customizationSchema));
          }
          console.info(
            "[ProductDetail] loaded from SAMPLE_PRODUCTS:",
            found.slug
          );
        } else {
          if (mounted) setError("Product not found");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) return <div className="p-6">Loading product...</div>;
  if (error)
    return (
      <div className="p-6">
        <div className="text-red-600 font-medium">Product not found</div>
        <Link
          to="/products"
          className="text-indigo-600 underline mt-2 inline-block"
        >
          Back to products
        </Link>
      </div>
    );

  // add item to cart and redirect to checkout
  function addToCartAndCheckout() {
    if (!product) return;
    // Build a cart item
    const item = {
      key: `${product._id || product.id}-${Date.now()}`, // simple unique key
      productId: product._id || product.id,
      title: product.title,
      qty: Math.max(1, Number(qty) || 1),
      unitPrice: Number(product.price || 0),
      price: Number(product.price || 0),
      customization: product.isCustomizable ? custom : undefined,
      // keep product snapshot to avoid relying on backend later
      snapshot: {
        title: product.title,
        images: product.images || [],
        slug: product.slug,
      },
    };

    // dispatch into cart
    dispatch({ type: "ADD_ITEM", payload: item });
    toast.success("Added to cart — redirecting to checkout");
    // go to checkout
    navigate("/checkout");
  }

  function handleCustomizeChange(name, value) {
    setCustom((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
      <div className="flex gap-6">
        <div className="w-96">
          <img
            src={product.images?.[0] || "/demo/placeholder.png"}
            alt={product.title}
            className="w-full h-80 object-cover rounded border"
          />
        </div>

        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{product.title}</h1>
          <div className="text-sm text-gray-600 mt-2">{product.category}</div>
          <div className="mt-4 text-gray-700">{product.description}</div>
          <div className="mt-4 font-semibold text-xl">₹{product.price}</div>

          {product.isCustomizable && (
            <div className="mt-4 p-3 bg-yellow-50 rounded">
              <div className="text-sm">
                This product supports customization.
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.customizationSchema &&
                Object.keys(product.customizationSchema).length > 0 ? (
                  Object.keys(product.customizationSchema).map((key) => (
                    <CustomField
                      key={key}
                      name={key}
                      field={product.customizationSchema[key]}
                      value={custom[key]}
                      onChange={handleCustomizeChange}
                    />
                  ))
                ) : (
                  <div className="text-xs text-gray-600">
                    No schema provided — simple text customization will be asked
                    in checkout.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* quantity + actions */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Qty</label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) =>
                  setQty(Math.max(1, Number(e.target.value || 1)))
                }
                className="w-20 p-2 border rounded"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={addToCartAndCheckout}
                className="px-4 py-2 rounded bg-indigo-600 text-white"
              >
                Buy now
              </button>
              <button
                onClick={() => {
                  // also allow adding to cart without redirect
                  const item = {
                    key: `${product._id || product.id}-${Date.now()}`,
                    productId: product._id || product.id,
                    title: product.title,
                    qty: Math.max(1, Number(qty) || 1),
                    unitPrice: Number(product.price || 0),
                    price: Number(product.price || 0),
                    customization: product.isCustomizable ? custom : undefined,
                    snapshot: {
                      title: product.title,
                      images: product.images || [],
                      slug: product.slug,
                    },
                  };
                  dispatch({ type: "ADD_ITEM", payload: item });
                  toast.success("Added to cart");
                }}
                className="px-4 py-2 rounded border"
              >
                Add to cart
              </button>

              <Link to="/products" className="px-4 py-2 rounded border">
                Back to products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
