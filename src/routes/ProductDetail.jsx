// src/routes/ProductDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { SAMPLE_PRODUCTS } from "./_data";
import { useToast } from "../context/ToastContext";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
  timeout: 7000,
});

export default function ProductDetail() {
  const { slug } = useParams();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    async function load() {
      try {
        // Try backend by slug
        const res = await api.get(`/products/${encodeURIComponent(slug)}`);
        if (!mounted) return;
        setProduct(res.data);
        console.info(
          "[ProductDetail] loaded from API",
          res.data?.slug || res.data?._id
        );
      } catch (err) {
        console.warn(
          "[ProductDetail] API fetch failed, falling back to SAMPLE_PRODUCTS:",
          err?.message || err
        );
        // fallback: find by slug or id in SAMPLE_PRODUCTS
        const bySlug = SAMPLE_PRODUCTS.find((p) => p.slug === slug);
        const byId = SAMPLE_PRODUCTS.find(
          (p) => p._id === slug || p.id === slug
        );
        const found = bySlug || byId;
        if (found) {
          if (mounted) setProduct(found);
          console.info(
            "[ProductDetail] loaded from SAMPLE_PRODUCTS:",
            found.slug
          );
        } else {
          // final fallback: if API returned 404, show friendly error
          if (mounted) {
            setError("Product not found");
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [slug, toast]);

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

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
      <div className="flex gap-6">
        <img
          src={product.images?.[0] || "/demo/placeholder.png"}
          alt={product.title}
          className="w-72 h-72 object-cover rounded border"
        />
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{product.title}</h1>
          <div className="text-sm text-gray-600 mt-2">{product.category}</div>
          <div className="mt-4 text-gray-700">{product.description}</div>
          <div className="mt-4 font-semibold text-xl">₹{product.price}</div>

          {product.isCustomizable && (
            <div className="mt-4 text-sm bg-yellow-50 p-2 rounded">
              This product supports customization.
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <Link
              to="/checkout"
              className="px-4 py-2 rounded bg-indigo-600 text-white"
            >
              Buy now
            </Link>
            <Link to="/products" className="px-4 py-2 rounded border">
              Back to products
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
