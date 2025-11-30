// src/components/Header.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth0 } from '@auth0/auth0-react'
import Profile from './Profile'

export default function Header() {
  const { state } = useCart()
  const { isAuthenticated } = useAuth0()

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto p-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-indigo-600 to-pink-500 text-white flex items-center justify-center font-bold">JT</div>
          <div>
            <div className="font-semibold">Jesko Technologies</div>
            <div className="text-xs text-gray-500">Laser-cut custom goods</div>
          </div>
        </Link>

        <nav className="flex items-center gap-6">
          <Link to="/products" className="text-sm hover:underline">Products</Link>
          <Link to="/admin" className="text-sm hover:underline">Admin</Link>
          <Link to="/cart" className="relative inline-flex items-center gap-2 px-3 py-2 rounded-md border">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
            </svg>
            Cart
            <span className="text-xs bg-indigo-600 text-white rounded-full px-2 py-0.5">{state.totalQty}</span>
          </Link>

          {/* Auth area */}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Profile />
            </div>
          ) : (
            <div>
              <AuthButtons />
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}

function AuthButtons() {
  const { loginWithRedirect } = useAuth0()
  // onClick handler surfaces errors in console so problems are visible
  async function handleLogin() {
    try {
      await loginWithRedirect({
        appState: { returnTo: window.location.pathname }
      })
    } catch (err) {
      // This will show if env is missing, package not installed, or popup blocked
      console.error('Auth0 login failed:', err)
      alert('Login failed — check console for details.')
    }
  }
  return (
    <div className="flex items-center gap-2">
      <button onClick={handleLogin} className="px-3 py-2 rounded text-sm border">Sign in</button>
    </div>
  )
}
