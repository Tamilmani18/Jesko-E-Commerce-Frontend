// src/components/SchemaEditor.jsx
import React, { useState } from 'react'

/**
 * Simple visual schema editor for customizationSchema
 * Supported field types: text, select, color, range
 *
 * Props:
 *  - schema: object (existing schema)
 *  - onChange(schema)
 */
export default function SchemaEditor({ schema = {}, onChange = () => {} }) {
  const [local, setLocal] = useState(schema)

  function addField() {
    const key = `field_${Date.now()}`
    const next = { ...local, [key]: { type: 'text', label: 'New Field', default: '' } }
    setLocal(next); onChange(next)
  }
  function updateField(key, nextField) {
    const next = { ...local, [key]: nextField }
    setLocal(next); onChange(next)
  }
  function removeField(key) {
    const next = { ...local }; delete next[key]
    setLocal(next); onChange(next)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">Fields</div>
        <button onClick={addField} className="px-2 py-1 rounded border text-sm">Add</button>
      </div>

      <div className="space-y-2">
        {Object.keys(local).length === 0 && <div className="text-xs text-gray-500">No fields yet</div>}
        {Object.entries(local).map(([k, f]) => (
          <div key={k} className="bg-gray-50 p-2 rounded border">
            <div className="flex items-center justify-between">
              <div className="font-medium">{f.label || k}</div>
              <div className="flex gap-2">
                <select value={f.type} onChange={e => updateField(k, { ...f, type: e.target.value })} className="p-1 border rounded text-sm">
                  <option value="text">Text</option>
                  <option value="select">Select</option>
                  <option value="color">Color</option>
                  <option value="range">Range</option>
                </select>
                <button onClick={() => removeField(k)} className="px-2 py-1 border rounded text-sm">Remove</button>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={f.label} onChange={e => updateField(k, { ...f, label: e.target.value })} className="p-1 border rounded" placeholder="Label" />
              <input value={f.default || ''} onChange={e => updateField(k, { ...f, default: e.target.value })} className="p-1 border rounded" placeholder="Default" />
              {f.type === 'select' && (
                <input value={f.options ? f.options.join(',') : ''} onChange={e => updateField(k, { ...f, options: e.target.value.split(',').map(o => o.trim()) })} className="p-1 border rounded col-span-2" placeholder="Comma separated options" />
              )}
              {f.type === 'range' && (
                <>
                  <input type="number" value={f.min || 0} onChange={e => updateField(k, { ...f, min: Number(e.target.value) })} className="p-1 border rounded" placeholder="min" />
                  <input type="number" value={f.max || 100} onChange={e => updateField(k, { ...f, max: Number(e.target.value) })} className="p-1 border rounded" placeholder="max" />
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="text-xs text-gray-500">Schema JSON (preview)</div>
        <pre className="text-xs bg-white p-2 rounded border max-h-48 overflow-auto">{JSON.stringify(local, null, 2)}</pre>
      </div>
    </div>
  )
}
