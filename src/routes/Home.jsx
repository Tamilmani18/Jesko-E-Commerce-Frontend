import React from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'

// Demo product list (replace with API data later)
import { SAMPLE_PRODUCTS } from './_data'

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-white shadow p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Design. Preview. Order — Made in India</h1>
          <p className="text-gray-600 mt-3">Custom name boards, gift articles, and precision components — build and buy from a single platform.</p>
          <div className="mt-6 flex gap-3">
            <Link to="/products" className="px-5 py-3 rounded-md bg-indigo-600 text-white">Shop Products</Link>
            <a className="px-5 py-3 rounded-md border">Learn More</a>
          </div>
        </div>
        <div className="w-full md:w-80 h-48 bg-gradient-to-br from-pink-50 to-yellow-50 rounded-lg flex items-center justify-center">
          <div className="text-gray-500">Live customization preview</div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Featured Products</h2>
          <Link to="/products" className="text-sm text-indigo-600">View all</Link>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {SAMPLE_PRODUCTS.slice(0, 3).map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  )
}
