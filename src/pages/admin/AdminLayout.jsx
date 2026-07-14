import { NavLink, useNavigate } from 'react-router-dom'
import { LuLayoutDashboard, LuPackage, LuShoppingBag, LuUsers, LuLeaf, LuLogOut, LuChevronRight } from 'react-icons/lu'
import './AdminLayout.css'

const navItems = [
  { to: '/admin',          label: 'Dashboard', icon: LuLayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products',  icon: LuPackage },
  { to: '/admin/orders',   label: 'Orders',    icon: LuShoppingBag },
  { to: '/admin/users',    label: 'Users',     icon: LuUsers },
]

function AdminLayout({ children }) {
  const navigate = useNavigate()
  const raw  = localStorage.getItem('ecom_user')
  const user = raw ? JSON.parse(raw) : {}

  function handleLogout() {
    localStorage.removeItem('ecom_user')
    navigate('/login')
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <LuLeaf size={22} className="sidebar-leaf" />
          <span>FreshKart</span>
          <span className="sidebar-badge">Admin</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              <LuChevronRight size={14} className="sidebar-arrow" />
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-avatar">{user.fullName?.[0] || 'A'}</div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user.fullName}</span>
            <span className="sidebar-user-role">Administrator</span>
          </div>
          <button className="sidebar-logout" onClick={handleLogout} aria-label="Logout">
            <LuLogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  )
}

export default AdminLayout
