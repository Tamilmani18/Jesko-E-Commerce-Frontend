// src/routes/PaymentSuccess.jsx
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useToast } from '../context/ToastContext'

export default function PaymentSuccess() {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const toast = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    async function loadOrder() {
      try {
        const id = sessionStorage.getItem('jesko_order_id')
        if (!id) {
          toast.info('No recent order found in this session.')
          setLoading(false)
          return
        }
        const res = await api.get(`/orders/${id}`)
        if (mounted) setOrder(res.data)
      } catch (err) {
        console.error('Failed to load order on success page', err?.response?.data || err.message)
        toast.error('Could not load order details')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadOrder()
    // clear the session storage key so refreshing won't keep showing same order
    return () => { mounted = false }
  }, [toast, navigate])

  if (loading) return <div className="text-center p-6">Loading order...</div>

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow text-center">
      <h2 className="text-2xl font-semibold">Payment successful</h2>
      <p className="mt-3 text-gray-600">Thank you! Your order is received and will be processed soon.</p>

      {!order ? (
        <div className="mt-4 text-sm text-gray-500">No order details available.</div>
      ) : (
        <div className="mt-4">
          <div className="font-medium">Order: {order.orderNumber}</div>
          <div className="text-sm text-gray-600 mt-2">Amount: ₹{order.totalAmount}</div>
          <div className="text-sm text-gray-600 mt-1">Payment status: {order.paymentStatus}</div>
          <div className="mt-4 flex justify-center gap-3">
            <Link to={`/orders/${order._id}`} className="px-4 py-2 rounded border">View order</Link>
            <Link to="/products" className="px-4 py-2 rounded bg-indigo-600 text-white">Continue shopping</Link>
          </div>
        </div>
      )}
    </div>
  )
}
