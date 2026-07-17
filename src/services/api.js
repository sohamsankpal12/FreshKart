const BASE = 'https://freshkart-omx6.onrender.com/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || `API error ${res.status}`)
  return data
}

const get   = (path)       => request(path)
const post  = (path, body) => request(path, { method: 'POST',  body: JSON.stringify(body) })
const put   = (path, body) => request(path, { method: 'PUT',   body: JSON.stringify(body) })
const patch = (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) })
const del   = (path)       => request(path, { method: 'DELETE' })

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const registerUser = (data)  => post('/auth/register', data)
export const loginUser    = (data)  => post('/auth/login',    data)

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
export const getProducts   = ()        => get('/products')
export const getProduct    = (id)      => get(`/products/${id}`)
export const createProduct = (data)    => post('/products', data)
export const updateProduct = (id, d)   => put(`/products/${id}`, d)
export const deleteProduct = (id)      => del(`/products/${id}`)

// ── CATEGORIES ────────────────────────────────────────────────────────────────
export const getCategories  = ()     => get('/categories')
export const createCategory = (data) => post('/categories', data)
export const deleteCategory = (id)   => del(`/categories/${id}`)

// ── ORDERS ────────────────────────────────────────────────────────────────────
export const getOrders       = ()       => get('/orders')
export const getOrdersByUser = (userId) => get(`/orders?userId=${userId}`)
export const updateOrderStatus = (id, status) => patch(`/orders/${id}`, { status })
export const deleteOrder       = (id)   => del(`/orders/${id}`)

export async function placeOrder({ userId, cart, address }) {
  return post('/orders', { userId, cart, address })
}

// ── USERS ─────────────────────────────────────────────────────────────────────
export const getUsers   = ()    => get('/users')
export const deleteUser = (id)  => del(`/users/${id}`)

// ── DASHBOARD STATS ───────────────────────────────────────────────────────────
export async function getDashboardStats() {
  const [products, orders, users] = await Promise.all([
    get('/products'),
    get('/orders'),
    get('/users'),
  ])
  const totalRevenue  = orders.reduce((s, o) => s + o.total, 0)
  const pendingOrders = orders.filter((o) => o.status === 'pending').length
  const customers     = users.filter((u) => u.role === 'customer').length
  const recentOrders  = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
  return { totalRevenue, totalOrders: orders.length, pendingOrders, totalProducts: products.length, customers, recentOrders }
}

// ── PROFILE ───────────────────────────────────────────────────────────────────
export const updateProfile  = (id, data) => patch(`/users/${id}`, data)
export const changePassword = (id, data) => patch(`/users/${id}/password`, data)
