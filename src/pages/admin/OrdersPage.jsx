import { useEffect, useState } from 'react'
import { LuLoader, LuShoppingBag, LuChevronDown, LuChevronUp, LuCheck } from 'react-icons/lu'
import { getOrders, updateOrderStatus } from '../../services/api'

const STATUSES = ['all', 'pending', 'shipped', 'delivered', 'cancelled']

const STATUS_CLASS = {
  pending:   'status-pending',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
  shipped:   'status-shipped',
}

export default function OrdersPage() {
  const [orders,   setOrders]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [filter,   setFilter]   = useState('all')
  const [expanded, setExpanded] = useState(null)
  const [saving,   setSaving]   = useState(null)   // orderId currently being saved

  useEffect(() => {
    getOrders().then(setOrders).finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(orderId, newStatus) {
    setSaving(orderId)
    try {
      await updateOrderStatus(orderId, newStatus)
      // Use _id for comparison — MongoDB returns _id
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      )
    } catch (err) {
      alert('Failed to update status: ' + (err.message || 'Unknown error'))
    } finally {
      setSaving(null)
    }
  }

  const displayed = filter === 'all'
    ? orders
    : orders.filter((o) => o.status === filter)

  return (
    <div style={{ padding: '0 0 40px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{orders.length} total orders</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 8, padding: '0 28px 20px', flexWrap: 'wrap' }}>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} style={{
            height: 32, padding: '0 16px', borderRadius: 8,
            border: '1.5px solid', cursor: 'pointer',
            borderColor: filter === s ? '#2d8653' : '#d1d5db',
            background:  filter === s ? '#2d8653' : '#fff',
            color:       filter === s ? '#fff'    : '#6b7280',
            fontWeight: 600, fontSize: 13,
            textTransform: 'capitalize', fontFamily: 'inherit',
          }}>
            {s === 'all'
              ? `All (${orders.length})`
              : `${s} (${orders.filter((o) => o.status === s).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-loading">
          <LuLoader size={20} className="spin" /> Loading orders...
        </div>
      ) : (
        <div style={{ padding: '0 28px' }}>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Update Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {displayed.length === 0 ? (
                  <tr>
                    <td colSpan="7">
                      <div className="empty-state">
                        <LuShoppingBag size={40} />
                        <p>No orders found</p>
                      </div>
                    </td>
                  </tr>
                ) : displayed.map((order) => {
                  const oid        = order._id
                  const isExpanded = expanded === oid
                  const isSaving   = saving   === oid

                  return (
                    <>
                      <tr key={oid}>
                        <td><strong>#{oid?.slice(-8).toUpperCase()}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {order.userId?.fullName || `User #${order.userId}`}
                          </div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>
                            {order.userId?.email}
                          </div>
                        </td>
                        <td><strong>₹{order.total}</strong></td>
                        <td>
                          <span className={`status-badge ${STATUS_CLASS[order.status] || ''}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </td>

                        {/* Status update dropdown */}
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <select
                              value={order.status}
                              disabled={isSaving}
                              onChange={(e) => handleStatusChange(oid, e.target.value)}
                              style={{
                                height: 32, padding: '0 8px',
                                border: '1.5px solid #d1d5db',
                                borderRadius: 6, fontSize: 13,
                                color: '#374151', background: '#fff',
                                cursor: isSaving ? 'not-allowed' : 'pointer',
                                fontFamily: 'inherit',
                                opacity: isSaving ? 0.6 : 1,
                              }}
                            >
                              {STATUSES.filter((s) => s !== 'all').map((s) => (
                                <option key={s} value={s} style={{ textTransform: 'capitalize' }}>
                                  {s.charAt(0).toUpperCase() + s.slice(1)}
                                </option>
                              ))}
                            </select>

                            {/* Saving spinner / done tick */}
                            {isSaving && (
                              <LuLoader size={14} className="spin" style={{ color: '#2d8653' }} />
                            )}
                          </div>
                        </td>

                        {/* Expand / collapse */}
                        <td>
                          <button
                            className="btn-icon"
                            onClick={() => setExpanded(isExpanded ? null : oid)}
                            title="View items"
                          >
                            {isExpanded
                              ? <LuChevronUp size={14} />
                              : <LuChevronDown size={14} />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded items row */}
                      {isExpanded && (
                        <tr key={`${oid}-items`}>
                          <td
                            colSpan="7"
                            style={{ background: '#f8faf8', padding: '14px 22px' }}
                          >
                            <div style={{
                              fontSize: 11, fontWeight: 700,
                              textTransform: 'uppercase', letterSpacing: '0.5px',
                              color: '#6b7280', marginBottom: 10,
                            }}>
                              Order Items
                            </div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                              <thead>
                                <tr>
                                  {['Product', 'Price', 'Qty', 'Subtotal'].map((h) => (
                                    <th key={h} style={{
                                      textAlign: 'left', padding: '4px 10px',
                                      color: '#9ca3af', fontWeight: 600,
                                    }}>
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {order.items?.map((item, i) => (
                                  <tr key={i}>
                                    <td style={{ padding: '6px 10px' }}>{item.name}</td>
                                    <td style={{ padding: '6px 10px' }}>₹{item.price}</td>
                                    <td style={{ padding: '6px 10px' }}>{item.qty}</td>
                                    <td style={{ padding: '6px 10px', fontWeight: 700 }}>
                                      ₹{item.price * item.qty}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>

                            {/* Delivery address if available */}
                            {order.address && (
                              <div style={{
                                marginTop: 14,
                                padding: '10px 14px',
                                background: '#fff',
                                borderRadius: 8,
                                border: '1px solid #e7ede8',
                                fontSize: 13,
                                color: '#374151',
                                lineHeight: 1.7,
                              }}>
                                <div style={{ fontWeight: 700, marginBottom: 2 }}>
                                  Delivery Address
                                </div>
                                <div>{order.address.fullName} · {order.address.phone}</div>
                                <div>
                                  {order.address.line1}, {order.address.city},
                                  {order.address.state} – {order.address.pincode}
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
