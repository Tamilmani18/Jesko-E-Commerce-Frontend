import React from 'react'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col">
      <div className="h-40 bg-gray-100 rounded-md mb-4 flex items-center justify-center">Image</div>
      <div className="flex-1">
        <h3 className="font-semibold">{product.title}</h3>
        <p className="text-sm text-gray-500 mt-1">Starting ₹{product.price}</p>
      </div>
      <div className="mt-4 flex gap-3">
        <Link to={`/products/${product.slug}`} className="px-3 py-2 rounded-md border text-sm">View</Link>
      </div>
    </div>
  )
}
