import { useState, useMemo, useEffect } from 'react'
import { LuSlidersHorizontal } from 'react-icons/lu'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'
import ProductModal from '../components/ProductModal'
import CartDrawer from '../components/CartDrawer'
import { useToast } from '../components/Toast'
import { products as staticProducts } from '../data/products'
import './HomePage.css'

const ALL = 'All'

/*
  Data loading strategy:
  1. Pehle json-server (db.json) se fetch karne ki koshish karo → http://localhost:3001
  2. Agar server nahi chal raha → staticProducts (src/data/products.js) fallback use karo

  Iska matlab:
  - Sirf db.json edit karo jab server chal raha ho
  - Server nahi chal raha toh products.js se products aayenge
*/
async function fetchProducts() {
  try {
    const res = await fetch('http://localhost:5000/api/products', { signal: AbortSignal.timeout(3000) })
    if (!res.ok) throw new Error('bad response')
    const data = await res.json()
    // MongoDB returns categoryId as populated object {_id, name}
    return data.map((p) => ({
      ...p,
      id:       p._id,
      category: p.categoryId?.name ?? p.category ?? '',
    }))
  } catch {
    return staticProducts
  }
}

function HomePage() {
  const [allProducts,     setAllProducts]    = useState(staticProducts)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cart,            setCart]           = useState([])
  const [cartOpen,        setCartOpen]       = useState(false)
  const [activeCategory,  setActiveCategory] = useState(ALL)
  const [sortBy,          setSortBy]         = useState('default')
  const [searchQuery,     setSearchQuery]    = useState('')
  const toast = useToast()

  // Load products on mount
  useEffect(() => {
    fetchProducts().then(setAllProducts)
  }, [])

  // Derive category list from loaded products
  const categories = useMemo(
    () => [ALL, ...new Set(allProducts.map((p) => p.category).filter(Boolean))],
    [allProducts]
  )

  // ── Cart helpers ──────────────────────────────────────────────────────────
  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id)
      if (existing) {
        toast({ message: `${product.name} quantity updated`, type: 'success' })
        return prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      }
      toast({ message: `${product.name} added to cart`, type: 'success' })
      return [...prev, { ...product, qty: 1 }]
    })
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

  function updateQty(id, qty) {
    if (qty < 1) return
    setCart((prev) => prev.map((i) => i.id === id ? { ...i, qty } : i))
  }

  const cartCount  = cart.reduce((sum, i) => sum + i.qty, 0)
  const cartQtyFor = (id) => cart.find((i) => i.id === id)?.qty ?? 0

  // ── Filter + sort ─────────────────────────────────────────────────────────
  const displayed = useMemo(() => {
    let list = activeCategory === ALL
      ? allProducts
      : allProducts.filter((p) => p.category === activeCategory)

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
    }

    if (sortBy === 'price-asc')  list = [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'rating')     list = [...list].sort((a, b) => b.rating - a.rating)

    return list
  }, [allProducts, activeCategory, sortBy, searchQuery])

  return (
    <div className="home-page">
      <Navbar
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      {/* Hero */}
      <section className="hero-banner">
        <div className="hero-text">
          <p className="hero-eyebrow">Freshness Delivered Daily</p>
          <h1 className="hero-heading">Your Weekly Groceries, Sorted.</h1>
          <p className="hero-sub">
            Farm-fresh produce, pantry essentials and more — delivered to your door.
          </p>
          <div className="hero-chips">
            <span className="hero-chip">Free delivery over ₹499</span>
            <span className="hero-chip">100% Fresh guarantee</span>
            <span className="hero-chip">Same-day dispatch</span>
          </div>
        </div>
      </section>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`pill ${activeCategory === cat ? 'pill-active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="sort-wrap">
          <LuSlidersHorizontal size={14} className="sort-icon" />
          <select
            id="sort-select"
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Product grid */}
      <main className="products-section">
        <p className="results-count">
          {displayed.length} {displayed.length === 1 ? 'product' : 'products'}
          {searchQuery.trim()
            ? ` for "${searchQuery}"`
            : activeCategory !== ALL
            ? ` in ${activeCategory}`
            : ''}
        </p>
        <div className="products-grid">
          {displayed.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              cartCount={cartQtyFor(product.id)}
              onOpenModal={setSelectedProduct}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </main>

      {/* Product detail modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          cartCount={cartQtyFor(selectedProduct.id)}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setCartOpen(false)}
          onRemove={removeFromCart}
          onUpdateQty={updateQty}
        />
      )}
    </div>
  )
}

export default HomePage
