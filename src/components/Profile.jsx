// src/components/Profile.jsx
import React, { useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { Link } from 'react-router-dom'

export default function Profile() {
  const { user, logout } = useAuth0()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 px-3 py-2 rounded border">
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium">
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="hidden sm:block text-sm">{user?.name?.split(' ')[0] || user?.email}</div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow p-2 z-50">
          <div className="px-2 py-1 text-sm text-gray-700">{user?.email}</div>
          <Link to="/profile" className="block px-2 py-2 text-sm hover:bg-gray-50 rounded">Profile</Link>
          <button onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })} className="w-full text-left px-2 py-2 text-sm hover:bg-gray-50 rounded">Sign out</button>
        </div>
      )}
    </div>
  )
}
