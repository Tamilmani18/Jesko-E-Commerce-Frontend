// src/routes/Products.jsx
import React from "react";
import ProductCard from "../components/ProductCard";
import useProducts from "../hooks/useProducts";

export default function Products() {
  const { products, loading, error } = useProducts();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">All Products</h2>
        {error && (
          <div className="text-sm text-yellow-700 bg-yellow-50 border border-yellow-100 px-3 py-1 rounded">
            Error loading from API — running in demo/offline mode.
          </div>
        )}
      </div>

      {loading && (
        <div className="mt-6">
          <div className="text-gray-600">Loading products...</div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {products.length === 0 ? (
          <div className="col-span-full text-gray-500">
            No products available.
          </div>
        ) : (
          products.map((p) => <ProductCard key={p.id} product={p} />)
        )}
      </div>
    </div>
  );
}
