import { LuStar } from 'react-icons/lu'
import './ProductCard.css'

function StarRating({ rating }) {
  return (
    <div className="stars" aria-label={`Rating: ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <LuStar
          key={s}
          className={s <= Math.round(rating) ? 'star filled' : 'star'}
        />
      ))}
      <span className="rating-value">{rating}</span>
    </div>
  )
}

function ProductCard({ product, onOpenModal, onAddToCart, cartCount }) {
  const discount =
    product.originalPrice
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null

  return (
    <article className="product-card" onClick={() => onOpenModal(product)}>
      {product.badge && (
        <span className={`card-badge badge-${product.badge.toLowerCase().replace(/ /g, '-')}`}>
          {product.badge}
        </span>
      )}

      <div className="card-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          className="card-image"
          loading="lazy"
        />
      </div>

      <div className="card-body">
        <span className="card-category">{product.category}</span>
        <h3 className="card-name">{product.name}</h3>

        <StarRating rating={product.rating} />
        <span className="card-reviews">({product.reviews.toLocaleString()} reviews)</span>

        <div className="card-price-row">
          <span className="card-price">₹{product.price}</span>
          {product.originalPrice && (
            <>
              <span className="card-original">₹{product.originalPrice}</span>
              <span className="card-discount">-{discount}%</span>
            </>
          )}
        </div>

        {product.unit && <span className="card-unit">{product.unit}</span>}

        <button
          className={`btn-add-cart ${cartCount > 0 ? 'in-cart' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            onAddToCart(product)
          }}
          aria-label={`Add ${product.name} to cart`}
        >
          {cartCount > 0 ? `In Cart (${cartCount})` : 'Add to Cart'}
        </button>
      </div>
    </article>
  )
}

export default ProductCard
