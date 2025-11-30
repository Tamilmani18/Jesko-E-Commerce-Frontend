// src/components/Sidebar.jsx
import React from 'react'
import { NavLink } from 'react-router-dom'

export default function Sidebar() {
  const linkCls = (isActive) => `block px-3 py-2 rounded ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100'}`
  return (
    <div className="bg-white p-3 rounded shadow">
      <div className="font-semibold mb-3">Admin</div>
      <nav className="space-y-1">
        <NavLink to="/admin" end className={({ isActive }) => linkCls(isActive)}>Overview</NavLink>
        <NavLink to="/admin/products" className={({ isActive }) => linkCls(isActive)}>Products</NavLink>
        <NavLink to="/admin/orders" className={({ isActive }) => linkCls(isActive)}>Orders</NavLink>
        <NavLink to="/admin/settings" className={({ isActive }) => linkCls(isActive)}>Settings</NavLink>
      </nav>
    </div>
  )
}
