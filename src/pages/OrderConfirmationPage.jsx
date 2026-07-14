import { Link, useLocation, Navigate } from 'react-router-dom'
import { LuCircleCheck, LuPackage, LuMapPin, LuArrowRight } from 'react-icons/lu'
import Navbar from '../components/Navbar'
import './OrderConfirmationPage.css'

const STATUS_MAP = {
  pending:   { label: 'Order Placed',   color: '#854d0e', bg: '#fef9c3' },
  shipped:   { label: 'Shipped',        color: '#0369a1', bg: '#e0f2fe' },
  delivered: { label: 'Delivered',      color: '#065f46', bg: '#d1fae5' },
  cancelled: { label: 'Cancelled',      color: '#991b1b', bg: '#fee2e2' },
}

function OrderConfirmationPage() {
  const location = useLocation()
  const order    = location.state?.order
  const cart     = location.state?.cart || []

  if (!order) return <Navigate to="/" replace />

  const { address } = order

  return (
    <div style={{ minHeight: '100svh', background: '#f4f7f4' }}>
      <Navbar cartCount={0} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />

      <div className="confirm-body">

        {/* Success banner */}
        <div className="confirm-banner">
          <div className="confirm-icon-wrap">
            <LuCircleCheck size={40} />
          </div>
          <h1 className="confirm-heading">Order Placed Successfully!</h1>
          <p className="confirm-sub">
            Thank you for your order. We'll start preparing it right away.
          </p>
          <div className="confirm-order-id">Order ID: <strong>#{order._id?.slice(-8).toUpperCase()}</strong></div>
        </div>

        <div className="confirm-grid">
          {/* Order Items */}
          <div className="confirm-card">
            <h2 className="confirm-card-title"><LuPackage size={17} /> Items Ordered</h2>
            <div className="confirm-items">
              {cart.map((item, i) => (
                <div key={item.id || item._id || i} className="confirm-item">
                  <img src={item.image} alt={item.name} className="confirm-item-img" />
                  <div className="confirm-item-info">
                    <div className="confirm-item-name">{item.name}</div>
                    <div className="confirm-item-meta">{item.unit} &nbsp;·&nbsp; Qty: {item.qty}</div>
                  </div>
                  <div className="confirm-item-price">₹{item.price * item.qty}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, borderTop: '1px solid #e7ede8', paddingTop: 16 }}>
              <div className="confirm-total-row"><span>Subtotal</span><span>₹{order.total}</span></div>
              <div className="confirm-total-row"><span>Delivery</span><span style={{ color: '#2d8653' }}>FREE</span></div>
              <div className="confirm-total-row grand"><span>Total Paid</span><span>₹{order.total}</span></div>
            </div>
          </div>

          {/* Delivery + Status */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Delivery address */}
            {address && (
              <div className="confirm-card">
                <h2 className="confirm-card-title"><LuMapPin size={17} /> Delivery Address</h2>
                <div className="confirm-address">
                  <p className="confirm-address-name">{address.fullName}</p>
                  <p>{address.line1}</p>
                  <p>{address.city}, {address.state} — {address.pincode}</p>
                  <p>Phone: {address.phone}</p>
                </div>
              </div>
            )}

            {/* Order status */}
            <div className="confirm-card">
              <h2 className="confirm-card-title">Order Status</h2>
              <div className="confirm-status-steps">
                {['pending', 'shipped', 'delivered'].map((step, idx) => {
                  const statusOrder = ['pending', 'shipped', 'delivered']
                  const currentIdx  = statusOrder.indexOf(order.status)
                  const done  = idx <= currentIdx
                  const meta  = STATUS_MAP[step]
                  return (
                    <div key={step} className={`status-step ${done ? 'done' : ''}`}>
                      <div className="status-step-dot" />
                      <div>
                        <div className="status-step-label" style={{ color: done ? meta.color : '#9ca3af' }}>
                          {meta.label}
                        </div>
                        {step === 'pending' && done && (
                          <div className="status-step-sub">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="confirm-actions">
              <Link to="/my-orders" className="btn-my-orders">
                View All Orders <LuArrowRight size={15} />
              </Link>
              <Link to="/" className="btn-keep-shopping">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmationPage
