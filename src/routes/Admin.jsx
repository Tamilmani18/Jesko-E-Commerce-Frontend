// src/routes/Admin.jsx
import React from 'react'
import ProtectedRoute from '../auth/ProtectedRoute'

function AdminInner() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Admin</h2>
      <div className="bg-white p-6 rounded-xl">
        <div className="text-sm text-gray-600">Product management and order viewing would be here. Protected with Auth0.</div>
      </div>
    </div>
  )
}

export default function Admin() {
  return (
    <ProtectedRoute>
      <AdminInner />
    </ProtectedRoute>
  )
}
