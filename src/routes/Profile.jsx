// src/routes/Profile.jsx
import React, { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useToast } from "../context/ToastContext";

export default function Profile() {
  const { user, getIdTokenClaims, isAuthenticated, logout } = useAuth0();
  const [claims, setClaims] = useState(null);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    if (isAuthenticated) {
      getIdTokenClaims()
        .then((c) => {
          if (mounted) setClaims(c);
        })
        .catch((err) => {
          console.error("Failed to read token claims", err);
          toast.error("Could not read token claims");
        });
    }
    return () => {
      mounted = false;
    };
  }, [getIdTokenClaims, isAuthenticated, toast]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Profile</h2>

      {!isAuthenticated ? (
        <div className="bg-white p-6 rounded shadow">
          Please sign in to view your profile.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded shadow">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-xl font-medium">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div>
                <div className="font-semibold">{user?.name}</div>
                <div className="text-xs text-gray-500">{user?.email}</div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <button
                onClick={() =>
                  logout({ logoutParams: { returnTo: window.location.origin } })
                }
                className="w-full px-3 py-2 rounded border"
              >
                Sign out
              </button>
              <button
                onClick={() => toast.info("This would refresh claims (demo).")}
                className="w-full px-3 py-2 rounded bg-indigo-50 text-indigo-700"
              >
                Refresh claims
              </button>
            </div>
          </div>

          <div className="md:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded shadow">
              <div className="text-sm text-gray-600">
                ID Token Claims (useful for debugging roles & permissions)
              </div>
              <pre className="mt-3 text-xs bg-gray-50 p-3 rounded overflow-auto max-h-64">
                {claims ? JSON.stringify(claims, null, 2) : "Loading claims..."}
              </pre>
            </div>

            <div className="bg-white p-4 rounded shadow">
              <div className="flex items-center justify-between">
                <div className="font-semibold">My Orders (demo)</div>
                <div className="text-xs text-gray-500">No real backend yet</div>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                You will see orders here when backend is connected and webhooks
                set.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
