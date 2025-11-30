// src/hooks/useProducts.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { SAMPLE_PRODUCTS } from "../routes/_data";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
  timeout: 7000,
});

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    console.info(
      "[useProducts] Starting fetch — DEV:",
      import.meta.env.DEV,
      "VITE_API_BASE:",
      import.meta.env.VITE_API_BASE
    );

    api
      .get("/products")
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res.data)) {
          console.info(
            "[useProducts] Loaded products from API (count):",
            res.data.length
          );
          setProducts(res.data);
        } else {
          console.warn(
            "[useProducts] API returned unexpected shape, falling back to SAMPLE_PRODUCTS",
            res.data
          );
          setProducts(SAMPLE_PRODUCTS);
        }
      })
      .catch((err) => {
        console.error(
          "[useProducts] Failed to load products from API:",
          err?.message || err
        );
        if (mounted) {
          setError(err);
          setProducts(SAMPLE_PRODUCTS);
          console.info(
            "[useProducts] Falling back to SAMPLE_PRODUCTS (count):",
            SAMPLE_PRODUCTS.length
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { products, loading, error };
}
