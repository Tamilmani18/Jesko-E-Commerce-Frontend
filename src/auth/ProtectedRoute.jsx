// src/auth/ProtectedRoute.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'

/**
 * Protects routes and redirects to login if not authenticated.
 * For role-based checks add logic to inspect user claim (e.g., in user[namespace].roles).
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0()

  if (isLoading) return <div>Loading...</div>

  if (!isAuthenticated) {
    // optional: trigger login
    loginWithRedirect()
    return <div>Redirecting to login...</div>
  }

  return children
}
