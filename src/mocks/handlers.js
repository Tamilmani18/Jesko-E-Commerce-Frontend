// src/mocks/handlers.js
import { rest } from 'msw'
import { SAMPLE_PRODUCTS } from '../routes/_data'

export const handlers = [
  // List products
  rest.get('/api/products', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json(SAMPLE_PRODUCTS))
  }),

  // Product by slug
  rest.get('/api/products/:slug', (req, res, ctx) => {
    const { slug } = req.params
    const p = SAMPLE_PRODUCTS.find(x => x.slug === slug)
    if (!p) return res(ctx.status(404), ctx.json({ error: 'not found' }))
    return res(ctx.status(200), ctx.json(p))
  }),

  // Admin product list (protected in real app)
  rest.get('/api/admin/products', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json(SAMPLE_PRODUCTS))
  }),

  // Admin orders
  rest.get('/api/admin/orders', (req, res, ctx) => {
    const orders = [
      { id: 'o1', number: 'ORD-1001', customer: 'Ravi', total: 1498, status: 'Processing' },
      { id: 'o2', number: 'ORD-1002', customer: 'Anitha', total: 899, status: 'Shipped' },
    ]
    return res(ctx.status(200), ctx.json(orders))
  })
]
