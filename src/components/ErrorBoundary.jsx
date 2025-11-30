// src/components/ErrorBoundary.jsx
import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null } }
  static getDerivedStateFromError(error) { return { hasError: true, error } }
  componentDidCatch(error, info) { console.error('ErrorBoundary caught', error, info) }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 max-w-3xl mx-auto">
          <div className="bg-red-50 border border-red-200 p-4 rounded">
            <div className="font-semibold">Something went wrong</div>
            <div className="text-xs text-gray-700 mt-2">{String(this.state.error)}</div>
            <div className="mt-3">
              <button onClick={() => this.setState({ hasError: false, error: null })} className="px-3 py-2 rounded border">Try again</button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
