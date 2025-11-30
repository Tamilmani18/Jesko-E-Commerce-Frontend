// src/context/ToastContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((t) => {
    const id = String(Date.now())
    setToasts(prev => [...prev, { id, ...t }])
    if (!t.stay) setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), t.duration || 3500)
  }, [])

  const api = {
    success: (msg) => push({ type: 'success', msg }),
    error: (msg) => push({ type: 'error', msg }),
    info: (msg) => push({ type: 'info', msg }),
  }

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="fixed right-4 bottom-6 z-50 flex flex-col gap-2">
        {toasts.map(t => <Toast key={t.id} toast={t} onClose={() => setToasts(prev => prev.filter(x => x.id !== t.id))} />)}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}

function Toast({ toast, onClose }) {
  const cls = toast.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-blue-50 border-blue-200 text-blue-800'
  return (
    <div className={`border ${cls} px-3 py-2 rounded shadow-sm flex items-center justify-between min-w-[220px]`}>
      <div className="text-sm">{toast.msg}</div>
      <button onClick={onClose} className="ml-2 text-xs">✕</button>
    </div>
  )
}
