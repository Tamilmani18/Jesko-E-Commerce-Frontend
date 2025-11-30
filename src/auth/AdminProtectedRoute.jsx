// src/auth/AdminProtectedRoute.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { readRolesFromClaims } from '../utils/auth'

/**
 * Wrap admin pages with <AdminProtectedRoute><AdminPanel /></AdminProtectedRoute>
 * This component checks:
 *  - user is authenticated
 *  - id token contains 'roles' and includes 'admin'
 *
 * Roles from Auth0 typically appear in a namespaced claim like:
 * { "https://yourdomain.com/roles": ["admin"] }
 *
 * If you are using Auth0 Authorization Core (roles in Access Token), adapt accordingly.
 */
export default function AdminProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, getIdTokenClaims, loginWithRedirect } = useAuth0()

  if (isLoading) return <div>Loading...</div>

  if (!isAuthenticated) {
    // trigger login -> after login user will return here
    loginWithRedirect()
    return <div>Redirecting to login...</div>
  }

  // We need to check claims for role; getIdTokenClaims returns a promise
  // But we cannot use async in render. We will synchronously render a RoleGate component.
  return <RoleGate getIdTokenClaims={getIdTokenClaims}>{children}</RoleGate>
}

/* RoleGate reads token claims asynchronously and renders children only if admin role present */
function RoleGate({ getIdTokenClaims, children }) {
  const [ok, setOk] = React.useState(null) // null = loading, false = forbidden, true = allowed

  React.useEffect(() => {
    let mounted = true
    getIdTokenClaims()
      .then(claims => {
        if (!mounted) return
        const roles = readRolesFromClaims(claims)
        setOk(Array.isArray(roles) && roles.includes('admin'))
      })
      .catch(() => mounted && setOk(false))
    return () => { mounted = false }
  }, [getIdTokenClaims])

  if (ok === null) return <div>Checking permissions...</div>
  if (!ok) return <div className="p-6 bg-white rounded shadow">Unauthorized — you need the admin role to access this page.</div>
  return <>{children}</>
}
