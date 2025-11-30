// src/utils/auth.js
/**
 * Auth0 roles are not in standard claims. Auth0 typically requires a namespaced claim.
 * For example, if you add roles under the claim "https://jesko.com/roles" you'll see:
 *   { "https://jesko.com/roles": ["admin"] }
 *
 * This helper checks common places for role claims:
 *  - a namespaced claim (scan object keys for 'roles')
 *  - a direct 'roles' claim
 *
 * Use this helper in frontend role checks.
 */

export function readRolesFromClaims(claims = {}) {
  if (!claims || typeof claims !== 'object') return []
  // 1) direct property
  if (Array.isArray(claims.roles)) return claims.roles
  // 2) check namespaced properties
  for (const key of Object.keys(claims)) {
    if (key.toLowerCase().includes('role') || key.toLowerCase().includes('roles')) {
      const val = claims[key]
      if (Array.isArray(val)) return val
      if (typeof val === 'string') return [val]
    }
  }
  // 3) fallback: maybe roles are in app_metadata in the user profile (not in id token),
  // which requires calling the Management API or custom rule to include them in the id token.
  return []
}
