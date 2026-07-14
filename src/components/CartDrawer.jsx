import { useNavigate } from 'react-router-dom'
import { LuX, LuShoppingBasket, LuMinus, LuPlus, LuArrowRight } from 'react-icons/lu'
import './CartDrawer.css'

function CartDrawer({ cart, onClose, onRemove, onUpdateQty }) {
  const navigate  = useNavigate()
  const total     = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0)

  function handleCheckout() {
    onClose()
    navigate('/checkout', { state: { cart } })
  }

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />

      <aside className="cart-drawer" aria-label="Shopping cart">
        {/* Header */}
        <div className="drawer-header">
          <div className="drawer-header-left">
            <LuShoppingBasket size={20} className="drawer-header-icon" />
            <h2 className="drawer-title">Your Cart</h2>
            {itemCount > 0 && <span className="drawer-count">{itemCount}</span>}
          </div>
          <button className="drawer-close" onClick={onClose} aria-label="Close cart">
            <LuX size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="drawer-items">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              <LuShoppingBasket size={48} className="drawer-empty-icon" />
              <p>Your cart is empty</p>
              <span>Add some fresh products to get started</span>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id || item._id} className="drawer-item">
                <img src={item.image} alt={item.name} className="drawer-item-img" />
                <div className="drawer-item-info">
                  <p className="drawer-item-name">{item.name}</p>
                  {item.unit && <p className="drawer-item-unit">{item.unit}</p>}
                  <p className="drawer-item-price">₹{item.price * item.qty}</p>
                  <div className="drawer-item-qty">
                    <button onClick={() => onUpdateQty(item.id || item._id, item.qty - 1)} disabled={item.qty <= 1} aria-label="Decrease">
                      <LuMinus size={12} />
                    </button>
                    <span>{item.qty}</span>
                    <button onClick={() => onUpdateQty(item.id || item._id, item.qty + 1)} aria-label="Increase">
                      <LuPlus size={12} />
                    </button>
                  </div>
                </div>
                <button className="drawer-item-remove" onClick={() => onRemove(item.id || item._id)} aria-label={`Remove ${item.name}`}>
                  <LuX size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
            <p className="drawer-free-delivery">
              {total >= 499 ? 'You qualify for free delivery!' : `Add ₹${499 - total} more for free delivery`}
            </p>
            <button className="drawer-checkout" onClick={handleCheckout}>
              Proceed to Checkout <LuArrowRight size={16} />
            </button>
            <button className="drawer-continue" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </>
  )
}

export default CartDrawer
