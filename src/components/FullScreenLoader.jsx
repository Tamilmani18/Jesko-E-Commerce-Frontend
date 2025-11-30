// src/components/FullScreenLoader.jsx
import React from 'react'

export default function FullScreenLoader({ message = 'Loading...' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60">
      <div className="bg-white p-4 rounded shadow flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-t-indigo-600 animate-spin"></div>
        <div>{message}</div>
      </div>
    </div>
  )
}
