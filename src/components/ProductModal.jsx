import { useEffect, useCallback } from 'react'
import {
  LuX,
  LuStar,
  LuShoppingCart,
  LuHeart,
  LuTruck,
  LuRefreshCw,
  LuShieldCheck,
} from 'react-icons/lu'
import './ProductModal.css'

function StarRating({ rating }) {
  return (
    <div className="modal-stars" aria-label={`Rating: ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <LuStar
          key={s}
          className={s <= Math.round(rating) ? 'star filled' : 'star'}
        />
      ))}
      <span className="modal-rating-value">{rating} / 5</span>
    </div>
  )
}

function ProductModal({ product, onClose, onAddToCart, cartCount }) {
  const handleKey = useCallback(
    (e) => { if (e.key === 'Escape') onClose() },
    [onClose]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [handleKey])

  if (!product) return null

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal-box">
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          <LuX size={18} />
        </button>

        <div className="modal-content">
          {/* Image */}
          <div className="modal-image-wrap">
            {product.badge && (
              <span className={`modal-badge badge-${product.badge.toLowerCase().replace(/ /g, '-')}`}>
                {product.badge}
              </span>
            )}
            <img src={product.image} alt={product.name} className="modal-image" />
          </div>

          {/* Details */}
          <div className="modal-details">
            <span className="modal-category">{product.category}</span>
            <h2 className="modal-title">{product.name}</h2>

            {product.unit && <span className="modal-unit">{product.unit}</span>}

            <StarRating rating={product.rating} />
            <p className="modal-reviews">{product.reviews.toLocaleString()} verified reviews</p>

            <div className="modal-price-row">
              <span className="modal-price">₹{product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="modal-original">₹{product.originalPrice}</span>
                  <span className="modal-discount">Save {discount}%</span>
                </>
              )}
            </div>

            <p className="modal-description">{product.description}</p>

            <div className="modal-actions">
              <button
                className={`modal-btn-cart ${cartCount > 0 ? 'in-cart' : ''}`}
                onClick={() => onAddToCart(product)}
              >
                <LuShoppingCart size={17} />
                {cartCount > 0 ? `In Cart (${cartCount})` : 'Add to Cart'}
              </button>
              <button className="modal-btn-wishlist" aria-label="Add to wishlist">
                <LuHeart size={17} />
              </button>
            </div>

            <ul className="modal-perks">
              <li>
                <LuTruck size={15} className="perk-icon" />
                Free delivery on orders over ₹499
              </li>
              <li>
                <LuRefreshCw size={15} className="perk-icon" />
                Same-day freshness guarantee
              </li>
              <li>
                <LuShieldCheck size={15} className="perk-icon" />
                Quality checked before dispatch
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductModal
