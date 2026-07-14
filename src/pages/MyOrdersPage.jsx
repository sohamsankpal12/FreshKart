import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LuPackage, LuArrowRight, LuShoppingBag, LuLoader,
  LuMapPin, LuChevronDown, LuChevronUp,
} from 'react-icons/lu'
import Navbar from '../components/Navbar'
import { getOrdersByUser } from '../services/api'
import './MyOrdersPage.css'

const STATUS_STYLE = {
  pending:   { label: 'Order Placed', className: 'badge-pending' },
  shipped:   { label: 'Shipped',      className: 'badge-shipped' },
  delivered: { label: 'Delivered',    className: 'badge-delivered' },
  cancelled: { label: 'Cancelled',    className: 'badge-cancelled' },
}

function MyOrdersPage() {
  const [orders,   setOrders]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [expanded, setExpanded] = useState(null)

  const raw  = localStorage.getItem('ecom_user')
  const user = raw ? JSON.parse(raw) : null

  useEffect(() => {
    if (!user) { setLoading(false); return }
    getOrdersByUser(user._id)
      .then(setOrders)
      .catch(() => setError('Could not load orders. Make sure the server is running.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ minHeight: '100svh', background: '#f4f7f4' }}>
      <Navbar cartCount={0} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />

      <div className="myorders-body">
        {/* Header */}
        <div className="myorders-header">
          <div>
            <h1 className="myorders-title">My Orders</h1>
            <p className="myorders-sub">
              {orders.length > 0 ? `${orders.length} order${orders.length > 1 ? 's' : ''} placed` : ''}
            </p>
          </div>
          <Link to="/" className="btn-shop-more">
            Shop More <LuArrowRight size={14} />
          </Link>
        </div>

        {/* States */}
        {!user ? (
          <div className="myorders-empty">
            <LuShoppingBag size={52} />
            <h2>Please sign in</h2>
            <p>Log in to view your order history.</p>
            <Link to="/login" className="btn-shop-more">Sign In</Link>
          </div>
        ) : loading ? (
          <div className="myorders-loading">
            <LuLoader size={22} className="spin" /> Loading your orders...
          </div>
        ) : error ? (
          <div className="myorders-error">{error}</div>
        ) : orders.length === 0 ? (
          <div className="myorders-empty">
            <LuShoppingBag size={52} />
            <h2>No orders yet</h2>
            <p>You haven't placed any orders. Start shopping!</p>
            <Link to="/" className="btn-shop-more">Browse Products</Link>
          </div>
        ) : (
          <div className="myorders-list">
            {orders.map((order) => {
              const st = STATUS_STYLE[order.status] || STATUS_STYLE.pending
              const isExpanded = expanded === order._id
              return (
                <div key={order._id} className="order-card">
                  {/* Card header */}
                  <div className="order-card-header">
                    <div className="order-card-left">
                      <LuPackage size={20} className="order-pkg-icon" />
                      <div>
                        <div className="order-id">Order #{order._id?.slice(-8).toUpperCase()}</div>
                        <div className="order-date">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="order-card-right">
                      <span className={`order-badge ${st.className}`}>{st.label}</span>
                      <span className="order-total">₹{order.total}</span>
                      <button
                        className="order-expand-btn"
                        onClick={() => setExpanded(isExpanded ? null : order._id)}
                        aria-label="Toggle details"
                      >
                        {isExpanded ? <LuChevronUp size={16} /> : <LuChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Items preview (always visible — up to 3) */}
                  <div className="order-items-preview">
                    {order.items?.slice(0, 3).map((item, i) => (
                      <div key={i} className="order-preview-item">
                        <span className="order-item-dot" />
                        <span>{item.name}</span>
                        <span className="order-item-qty">×{item.qty}</span>
                        <span className="order-item-price">₹{item.price * item.qty}</span>
                      </div>
                    ))}
                    {order.items?.length > 3 && (
                      <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
                        + {order.items.length - 3} more item(s)
                      </div>
                    )}
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="order-expanded">
                      {/* All items */}
                      <div className="order-section-label">All Items</div>
                      {order.items?.map((item, i) => (
                        <div key={i} className="order-detail-item">
                          <span>{item.name}</span>
                          <span style={{ color: '#6b7280' }}>Qty: {item.qty}</span>
                          <span style={{ fontWeight: 700 }}>₹{item.price * item.qty}</span>
                        </div>
                      ))}

                      {/* Delivery address */}
                      {order.address && (
                        <>
                          <div className="order-section-label" style={{ marginTop: 14 }}>
                            <LuMapPin size={13} /> Delivery Address
                          </div>
                          <div className="order-address">
                            <strong>{order.address.fullName}</strong> · {order.address.phone}
                            <br />
                            {order.address.line1}, {order.address.city}, {order.address.state} – {order.address.pincode}
                          </div>
                        </>
                      )}

                      {/* Totals */}
                      <div className="order-totals">
                        <div className="order-total-row"><span>Items Total</span><span>₹{order.total}</span></div>
                        <div className="order-total-row"><span>Delivery</span><span style={{ color: '#2d8653' }}>FREE</span></div>
                        <div className="order-total-row grand"><span>Total Paid</span><span>₹{order.total}</span></div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyOrdersPage
