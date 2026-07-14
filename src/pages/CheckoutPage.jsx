import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { LuMapPin, LuCreditCard, LuShieldCheck, LuArrowLeft } from 'react-icons/lu'
import Navbar from '../components/Navbar'
import { placeOrder } from '../services/api'
import './CheckoutPage.css'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh',
]

const EMPTY_ADDRESS = {
  fullName: '', phone: '', line1: '', city: '', state: '', pincode: '',
}

function validate(addr) {
  const e = {}
  if (!addr.fullName.trim())             e.fullName = 'Required'
  if (!addr.phone.trim())                e.phone    = 'Required'
  else if (!/^\d{10}$/.test(addr.phone)) e.phone    = 'Enter valid 10-digit number'
  if (!addr.line1.trim())                e.line1    = 'Required'
  if (!addr.city.trim())                 e.city     = 'Required'
  if (!addr.state)                       e.state    = 'Required'
  if (!addr.pincode.trim())              e.pincode  = 'Required'
  else if (!/^\d{6}$/.test(addr.pincode)) e.pincode = 'Enter valid 6-digit pincode'
  return e
}

function CheckoutPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const cart      = location.state?.cart || []

  const raw  = localStorage.getItem('ecom_user')
  const user = raw ? JSON.parse(raw) : null

  const [address,   setAddress]   = useState(EMPTY_ADDRESS)
  const [errors,    setErrors]    = useState({})
  const [payment,   setPayment]   = useState('cod')
  const [submitted, setSubmitted] = useState(false)
  const [loading,   setLoading]   = useState(false)

  const subtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const delivery  = subtotal >= 499 ? 0 : 49
  const total     = subtotal + delivery

  function handleChange(e) {
    const updated = { ...address, [e.target.name]: e.target.value }
    setAddress(updated)
    if (submitted) setErrors(validate(updated))
  }

  async function handlePlaceOrder() {
    setSubmitted(true)
    const errs = validate(address)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)
    try {
      const order = await placeOrder({ userId: user._id, cart, address })
      navigate('/order-confirmation', { state: { order, cart } })
    } catch (err) {
      alert(err.message || 'Order failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Not logged in
  if (!user) {
    return (
      <div className="checkout-page">
        <Navbar cartCount={0} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />
        <div className="checkout-body">
          <div className="checkout-login-prompt">
            <h2>Please sign in to checkout</h2>
            <p>You need to be logged in to place an order.</p>
            <Link to="/login" className="btn-go-login">Sign In</Link>
          </div>
        </div>
      </div>
    )
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <Navbar cartCount={0} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />
        <div className="checkout-body">
          <div className="checkout-login-prompt">
            <h2>Your cart is empty</h2>
            <p>Add some products before checking out.</p>
            <Link to="/" className="btn-go-login">Shop Now</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <Navbar cartCount={cart.reduce((s, i) => s + i.qty, 0)} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />

      <div className="checkout-body">
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Page heading */}
          <div>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#2d8653', fontWeight: 600, textDecoration: 'none', marginBottom: 12 }}>
              <LuArrowLeft size={15} /> Back to Shop
            </Link>
            <h1 className="checkout-page-title">Checkout</h1>
            <p className="checkout-page-sub">Hi {user.fullName} — fill in your delivery details below</p>
          </div>

          {/* Delivery Address */}
          <div className="checkout-card">
            <h2 className="checkout-card-title"><LuMapPin size={18} /> Delivery Address</h2>
            <div className="checkout-form">
              <div className="form-row-2">
                <div className="field-group">
                  <label className="field-label">Full Name *</label>
                  <input className={`field-input ${errors.fullName ? 'error' : ''}`} name="fullName" value={address.fullName} onChange={handleChange} placeholder="As on ID" />
                  {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                </div>
                <div className="field-group">
                  <label className="field-label">Phone Number *</label>
                  <input className={`field-input ${errors.phone ? 'error' : ''}`} name="phone" value={address.phone} onChange={handleChange} placeholder="10-digit mobile" maxLength={10} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Address Line *</label>
                <input className={`field-input ${errors.line1 ? 'error' : ''}`} name="line1" value={address.line1} onChange={handleChange} placeholder="House no., street, area" />
                {errors.line1 && <span className="field-error">{errors.line1}</span>}
              </div>

              <div className="form-row-2">
                <div className="field-group">
                  <label className="field-label">City *</label>
                  <input className={`field-input ${errors.city ? 'error' : ''}`} name="city" value={address.city} onChange={handleChange} placeholder="City" />
                  {errors.city && <span className="field-error">{errors.city}</span>}
                </div>
                <div className="field-group">
                  <label className="field-label">Pincode *</label>
                  <input className={`field-input ${errors.pincode ? 'error' : ''}`} name="pincode" value={address.pincode} onChange={handleChange} placeholder="6-digit pincode" maxLength={6} />
                  {errors.pincode && <span className="field-error">{errors.pincode}</span>}
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">State *</label>
                <select className={`field-input ${errors.state ? 'error' : ''}`} name="state" value={address.state} onChange={handleChange}>
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.state && <span className="field-error">{errors.state}</span>}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="checkout-card">
            <h2 className="checkout-card-title"><LuCreditCard size={18} /> Payment Method</h2>
            <div className="payment-options">
              {[
                { value: 'cod',  label: 'Cash on Delivery', sub: 'Pay when your order arrives' },
                { value: 'upi',  label: 'UPI',              sub: 'Google Pay, PhonePe, Paytm' },
                { value: 'card', label: 'Debit / Credit Card', sub: 'Visa, Mastercard, RuPay' },
              ].map((opt) => (
                <label key={opt.value} className={`payment-option ${payment === opt.value ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value={opt.value}
                    checked={payment === opt.value} onChange={() => setPayment(opt.value)} />
                  <div>
                    <div className="payment-option-label">{opt.label}</div>
                    <div className="payment-option-sub">{opt.sub}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right column — Order Summary */}
        <div className="summary-card">
          <h2 className="summary-title">Order Summary</h2>

          <div className="summary-items">
            {cart.map((item) => (
              <div key={item.id || item._id} className="summary-item">
                <img src={item.image} alt={item.name} className="summary-item-img" />
                <div className="summary-item-info">
                  <div className="summary-item-name">{item.name}</div>
                  <div className="summary-item-qty">Qty: {item.qty} × ₹{item.price}</div>
                </div>
                <div className="summary-item-price">₹{item.price * item.qty}</div>
              </div>
            ))}
          </div>

          <hr className="summary-divider" />

          <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
          <div className="summary-row">
            <span>Delivery</span>
            <span style={{ color: delivery === 0 ? '#2d8653' : '#374151' }}>
              {delivery === 0 ? 'FREE' : `₹${delivery}`}
            </span>
          </div>

          <hr className="summary-divider" />
          <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>

          {delivery === 0 && (
            <p className="summary-free-del">Free delivery applied!</p>
          )}

          <button className="btn-place-order" onClick={handlePlaceOrder} disabled={loading}>
            {loading
              ? <span className="btn-spinner-sm" />
              : <><LuShieldCheck size={16} /> Place Order</>}
          </button>

          <p style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', marginTop: 10 }}>
            Secure checkout — your data is safe
          </p>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
