import React, { useEffect, useRef, useState } from 'react'
import { useCart } from '../context/CartContext'
import { shortHash } from '../lib/utils'

/**
 * Props:
 *  - product: product object with customizationSchema
 */
export default function ProductCustomization({ product }) {
  const schema = product.customizationSchema || {}
  const init = {}
  Object.keys(schema).forEach(k => (init[k] = schema[k].default))
  const [options, setOptions] = useState(init)
  const canvasRef = useRef(null)
  const { dispatch } = useCart()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width = 800
    const h = canvas.height = 250
    ctx.clearRect(0, 0, w, h)

    // Material background
    const mat = options.material || 'Plywood'
    ctx.fillStyle = mat === 'Plywood' ? '#F6E9D7' : mat === 'Acrylic' ? '#F0F9FF' : '#F3F4F6'
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = options.color || '#111827'
    const fontSize = options.fontSize || 48
    const family = options.fontFamily || 'serif'
    ctx.font = `${fontSize}px ${family}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const text = options.text || ''
    wrapText(ctx, text, w / 2, h / 2, w - 40, fontSize + 6)

    // Border
    ctx.strokeStyle = '#d1d5db'
    ctx.lineWidth = 2
    ctx.strokeRect(6, 6, w - 12, h - 12)
  }, [options])

  function handleChange(k, v) {
    setOptions(prev => ({ ...prev, [k]: v }))
  }

  function addToCart() {
    const key = `${product.id}::${shortHash(options)}`
    dispatch({ type: 'ADD_ITEM', payload: { key, productId: product.id, title: product.title, price: product.price, qty: 1, customization: options } })
    alert('Added customized item to cart (demo).')
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <canvas ref={canvasRef} className="w-full rounded-md border" />
        <div className="text-xs text-gray-500 mt-2">Live 2D preview (client side)</div>
      </div>

      <div className="space-y-4">
        {Object.keys(schema).map(key => {
          const field = schema[key]
          if (field.type === 'text') {
            return (
              <label key={key} className="flex flex-col">
                <span className="text-sm text-gray-600">{field.label}</span>
                <input value={options[key] || ''} onChange={(e) => handleChange(key, e.target.value)} className="mt-1 p-2 border rounded" />
              </label>
            )
          }
          if (field.type === 'select') {
            return (
              <label key={key} className="flex flex-col">
                <span className="text-sm text-gray-600">{field.label}</span>
                <select value={options[key]} onChange={(e) => handleChange(key, e.target.value)} className="mt-1 p-2 border rounded">
                  {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </label>
            )
          }
          if (field.type === 'range') {
            return (
              <label key={key} className="flex flex-col">
                <span className="text-sm text-gray-600">{field.label} — {options[key]}</span>
                <input type="range" min={field.min} max={field.max} value={options[key]} onChange={(e) => handleChange(key, Number(e.target.value))} />
              </label>
            )
          }
          if (field.type === 'color') {
            return (
              <label key={key} className="flex flex-col">
                <span className="text-sm text-gray-600">{field.label}</span>
                <input type="color" value={options[key]} onChange={(e) => handleChange(key, e.target.value)} className="mt-1 p-1 rounded" />
              </label>
            )
          }
          return null
        })}

        <div className="flex gap-3">
          <button onClick={addToCart} className="px-4 py-2 rounded bg-indigo-600 text-white">Add to cart</button>
        </div>
      </div>
    </div>
  )
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ')
  let line = ''
  let testY = y
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' '
    const metrics = ctx.measureText(testLine)
    const testWidth = metrics.width
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, testY)
      line = words[n] + ' '
      testY += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, testY)
}
