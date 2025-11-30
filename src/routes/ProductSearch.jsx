// src/routes/ProductSearch.jsx
import React, { useEffect, useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function ProductSearch() {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();

  // filter state
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [customOnly, setCustomOnly] = useState(false);
  const [priceMax, setPriceMax] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get("/products")
      .then((res) => {
        if (!mounted) return;
        setAll(res.data || []);
      })
      .catch((err) => {
        console.error("product list fetch", err?.response?.data || err.message);
        setError("Could not load products");
        toast.error("Could not load products");
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [toast]);

  const categories = useMemo(() => {
    const set = new Set(all.map((p) => p.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [all]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return all.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (customOnly && !p.isCustomizable) return false;
      if (
        priceMax &&
        Number(priceMax) > 0 &&
        Number(p.price) > Number(priceMax)
      )
        return false;
      if (!qq) return true;
      return (
        (p.title || "").toLowerCase().includes(qq) ||
        (p.description || "").toLowerCase().includes(qq)
      );
    });
  }, [all, q, category, customOnly, priceMax]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products..."
            className="border px-3 py-2 rounded w-72"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border px-2 py-2 rounded"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            placeholder="Max price"
            type="number"
            className="border px-2 py-2 rounded w-28"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={customOnly}
              onChange={(e) => setCustomOnly(e.target.checked)}
            />{" "}
            Customizable only
          </label>
        </div>

        <div className="text-sm text-gray-600">{filtered.length} products</div>
      </div>

      {loading && <div>Loading products...</div>}
      {error && <div className="text-red-600">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p) => (
          <ProductCard key={p._id || p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
