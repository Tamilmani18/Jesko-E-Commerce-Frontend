import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { state, dispatch } = useCart()
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Your Cart</h2>
      {state.items.length === 0 ? (
        <div className="text-gray-500">Your cart is empty.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {state.items.map(it => (
            <div key={it.key} className="bg-white p-4 rounded flex items-center justify-between">
              <div>
                <div className="font-semibold">{it.title}</div>
                {it.customization && <div className="text-xs text-gray-500">Customized</div>}
                <div className="text-sm text-gray-600 mt-1">₹{it.price} × {it.qty}</div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: it.key })} className="px-3 py-2 border rounded">Remove</button>
              </div>
            </div>
          ))}

          <div className="bg-white p-4 rounded flex items-center justify-between">
            <div className="text-sm text-gray-600">Total</div>
            <div className="font-semibold">₹{state.total}</div>
          </div>

          <div>
            <Link to="/checkout" className="px-4 py-2 rounded bg-indigo-600 text-white">Proceed to checkout</Link>
          </div>
        </div>
      )}
    </div>
  )
}
