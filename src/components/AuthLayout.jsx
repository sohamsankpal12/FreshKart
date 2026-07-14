import { Link } from 'react-router-dom'
import { LuLeaf } from 'react-icons/lu'
import './AuthLayout.css'

function AuthLayout({ children, title, subtitle, switchText, switchLinkText, switchLinkTo }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <Link to="/" className="brand-logo">
            <LuLeaf className="brand-leaf-icon" />
            <span className="brand-name">FreshKart</span>
          </Link>
        </div>

        <div className="auth-header">
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        </div>

        <div className="auth-body">{children}</div>

        <p className="auth-switch">
          {switchText}{' '}
          <Link to={switchLinkTo} className="auth-switch-link">
            {switchLinkText}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default AuthLayout
