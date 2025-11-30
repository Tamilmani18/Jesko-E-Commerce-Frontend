// src/lib/api.js
import axios from "axios";

// Get VITE_API_BASE from .env
const RAW_BASE = import.meta.env.VITE_API_BASE || "";

// Remove trailing slash if present
export const API_BASE = RAW_BASE.replace(/\/+$/, "");

console.info("[api] API_BASE =", API_BASE || "(empty — relative)");

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Admin Request Helper
export async function adminRequest(getToken, config) {
  const token = await getToken();
  return api({
    ...config,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(config.headers || {}),
    },
  });
}
