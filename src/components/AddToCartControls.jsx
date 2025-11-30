import React, { useState } from 'react'
import { useCart } from '../context/CartContext'

export default function AddToCartControls({ product }) {
  const { dispatch } = useCart()
  const [qty, setQty] = useState(1)

  function add() {
    const key = product.id
    dispatch({ type: 'ADD_ITEM', payload: { key, productId: product.id, title: product.title, price: product.price, qty } })
  }

  return (
    <div className="space-y-3">
      <div className="text-sm text-gray-600">Quantity</div>
      <div className="flex items-center gap-2">
        <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 rounded border">-</button>
        <div>{qty}</div>
        <button onClick={() => setQty((q) => q + 1)} className="px-3 py-2 rounded border">+</button>
      </div>
      <button onClick={add} className="w-full px-3 py-2 rounded bg-indigo-600 text-white">Add to cart</button>
    </div>
  )
}
