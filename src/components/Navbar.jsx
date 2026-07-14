import { Link, useNavigate } from 'react-router-dom'
import { LuShoppingCart, LuSearch, LuLeaf, LuUser, LuLogOut, LuPackage } from 'react-icons/lu'
import './Navbar.css'

function Navbar({ cartCount, onCartOpen, searchQuery, onSearch }) {
  const navigate = useNavigate()
  const raw = localStorage.getItem('ecom_user')
  const user = raw ? JSON.parse(raw) : null

  function handleLogout() {
    localStorage.removeItem('ecom_user')
    navigate('/')
    window.location.reload()
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        <LuLeaf className="brand-leaf" />
        <span className="navbar-name">FreshKart</span>
      </Link>

      <div className="navbar-search">
        <LuSearch className="search-icon" />
        <input
          type="search"
          placeholder="Search groceries..."
          className="search-input"
          aria-label="Search groceries"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>

      <nav className="navbar-actions" aria-label="Site navigation">
        {user ? (
          <>
            <Link to="/profile" className="navbar-user navbar-user-link">
              <LuUser size={15} />
              <span>{user.fullName.split(' ')[0]}</span>
            </Link>
            <Link to="/my-orders" className="navbar-btn navbar-btn-ghost">
              <LuPackage size={15} /> My Orders
            </Link>
            <button onClick={handleLogout} className="navbar-btn navbar-btn-outline">
              <LuLogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login"    className="navbar-btn navbar-btn-ghost">Sign In</Link>
            <Link to="/register" className="navbar-btn navbar-btn-solid">Register</Link>
          </>
        )}

        <button
          className="navbar-cart"
          onClick={onCartOpen}
          aria-label={`Cart, ${cartCount} item${cartCount !== 1 ? 's' : ''}`}
        >
          <LuShoppingCart size={20} />
          {cartCount > 0 && (
            <span className="cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
          )}
        </button>
      </nav>
    </header>
  )
}

export default Navbar
