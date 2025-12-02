// src/routes/Orders.jsx
import React from 'react'
import { Link } from 'react-router-dom'

export default function Orders() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded shadow text-center">
        <h2 className="text-xl font-semibold">My Orders</h2>
        <p className="mt-3 text-gray-600">This page will list your previous orders. For now, orders are stored in the demo backend and this feature will be available once authentication and order-history endpoints are completed.</p>

        <div className="mt-6 flex justify-center gap-3">
          <Link to="/products" className="px-4 py-2 rounded border">Back to shop</Link>
        </div>
      </div>
    </div>
  )
}
