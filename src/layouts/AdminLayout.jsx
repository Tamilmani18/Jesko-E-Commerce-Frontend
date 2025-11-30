// src/layouts/AdminLayout.jsx
import React from 'react'
import Sidebar from '../components/Sidebar'

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-[70vh] bg-gray-50 rounded-md">
      <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 md:grid-cols-6 gap-6">
        <aside className="md:col-span-1">
          <Sidebar />
        </aside>
        <section className="md:col-span-5">
          {children}
        </section>
      </div>
    </div>
  )
}
