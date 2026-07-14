import { useEffect, useState, useCallback } from 'react'
import { LuPlus, LuPencil, LuTrash2, LuX, LuLoader, LuPackage } from 'react-icons/lu'
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '../../services/api'

const EMPTY = { name: '', categoryId: '', price: '', originalPrice: '', stock: '', unit: '', badge: '', image: '', description: '' }
const BADGES = ['', 'Organic', 'Fresh Today', 'Sale', 'Best Seller']

export default function ProductsPage() {
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(null)   // null | 'add' | 'edit' | 'delete'
  const [selected,   setSelected]   = useState(null)
  const [form,       setForm]       = useState(EMPTY)
  const [saving,     setSaving]     = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([getProducts(), getCategories()])
      .then(([p, c]) => { setProducts(p); setCategories(c) })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const catName = (id) => categories.find((c) => c.id === Number(id))?.name ?? '—'

  function openAdd() { setForm(EMPTY); setSelected(null); setModal('add') }
  function openEdit(p) {
    setSelected(p)
    setForm({ name: p.name, categoryId: p.categoryId, price: p.price, originalPrice: p.originalPrice ?? '', stock: p.stock, unit: p.unit ?? '', badge: p.badge ?? '', image: p.image ?? '', description: p.description ?? '' })
    setModal('edit')
  }
  function openDelete(p) { setSelected(p); setModal('delete') }
  function closeModal()  { setModal(null); setSelected(null) }
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  async function handleSave() {
    if (!form.name || !form.price || !form.categoryId) return
    setSaving(true)
    const payload = {
      ...form,
      categoryId:    Number(form.categoryId),
      price:         Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      stock:         Number(form.stock) || 0,
      badge:         form.badge || null,
      rating:        selected?.rating ?? 4.5,
      reviews:       selected?.reviews ?? 0,
    }
    try {
      if (modal === 'add')  await createProduct(payload)
      if (modal === 'edit') await updateProduct(selected.id, { ...payload, id: selected.id })
      load(); closeModal()
    } finally { setSaving(false) }
  }

  async function handleDelete() {
    setSaving(true)
    try { await deleteProduct(selected.id); load(); closeModal() }
    finally { setSaving(false) }
  }

  return (
    <div style={{ padding: '0 0 40px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} products in catalogue</p>
        </div>
        <button className="btn-admin-primary" onClick={openAdd}><LuPlus size={16} /> Add Product</button>
      </div>

      {loading ? (
        <div className="admin-loading"><LuLoader size={20} className="spin" /> Loading...</div>
      ) : (
        <div style={{ padding: '0 28px' }}>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Badge</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan="6"><div className="empty-state"><LuPackage size={40} /><p>No products yet</p></div></td></tr>
                ) : products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={p.image} alt={p.name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', background: '#f3f4f6', flexShrink: 0 }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{p.name}</div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>{p.unit}</div>
                        </div>
                      </div>
                    </td>
                    <td>{catName(p.categoryId)}</td>
                    <td>
                      <strong>₹{p.price}</strong>
                      {p.originalPrice && <span style={{ fontSize: 12, color: '#9ca3af', textDecoration: 'line-through', marginLeft: 6 }}>₹{p.originalPrice}</span>}
                    </td>
                    <td><span style={{ color: p.stock < 10 ? '#ef4444' : '#374151', fontWeight: p.stock < 10 ? 700 : 400 }}>{p.stock}</span></td>
                    <td>{p.badge ? <span className="status-badge status-delivered">{p.badge}</span> : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-icon" onClick={() => openEdit(p)}><LuPencil size={14} /></button>
                        <button className="btn-icon btn-icon-danger" onClick={() => openDelete(p)}><LuTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay-admin">
          <div className="modal-box-admin">
            <div className="modal-admin-header">
              <h2 className="modal-admin-title">{modal === 'add' ? 'Add Product' : 'Edit Product'}</h2>
              <button className="btn-icon" onClick={closeModal}><LuX size={16} /></button>
            </div>
            <div className="modal-admin-body">
              <div className="form-row">
                <div className="admin-form-group full-width">
                  <label className="admin-label">Product Name *</label>
                  <input className="admin-input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Organic Whole Milk" />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Category *</label>
                  <select className="admin-select" name="categoryId" value={form.categoryId} onChange={handleChange}>
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Unit</label>
                  <input className="admin-input" name="unit" value={form.unit} onChange={handleChange} placeholder="e.g. 1 L, 500 g" />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Price (₹) *</label>
                  <input className="admin-input" name="price" type="number" value={form.price} onChange={handleChange} placeholder="89" />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Original Price (₹)</label>
                  <input className="admin-input" name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} placeholder="Leave blank if no discount" />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Stock</label>
                  <input className="admin-input" name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="50" />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Badge</label>
                  <select className="admin-select" name="badge" value={form.badge} onChange={handleChange}>
                    {BADGES.map((b) => <option key={b} value={b}>{b || 'None'}</option>)}
                  </select>
                </div>
                <div className="admin-form-group full-width">
                  <label className="admin-label">Image URL</label>
                  <input className="admin-input" name="image" value={form.image} onChange={handleChange} placeholder="https://..." />
                </div>
                <div className="admin-form-group full-width">
                  <label className="admin-label">Description</label>
                  <textarea className="admin-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Product description..." />
                </div>
              </div>
            </div>
            <div className="modal-admin-footer">
              <button className="btn-admin-cancel" onClick={closeModal}>Cancel</button>
              <button className="btn-admin-primary" onClick={handleSave} disabled={saving}>
                {saving && <LuLoader size={14} className="spin" />}
                {modal === 'add' ? 'Create Product' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {modal === 'delete' && selected && (
        <div className="modal-overlay-admin">
          <div className="modal-box-admin">
            <div className="modal-admin-header">
              <h2 className="modal-admin-title">Delete Product</h2>
              <button className="btn-icon" onClick={closeModal}><LuX size={16} /></button>
            </div>
            <div className="modal-admin-body">
              <p style={{ color: '#374151', fontSize: 15 }}>
                Are you sure you want to delete <strong>"{selected.name}"</strong>? This cannot be undone.
              </p>
            </div>
            <div className="modal-admin-footer">
              <button className="btn-admin-cancel" onClick={closeModal}>Cancel</button>
              <button className="btn-admin-danger" onClick={handleDelete} disabled={saving}>
                {saving ? <LuLoader size={14} className="spin" /> : <LuTrash2 size={14} />} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
