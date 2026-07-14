import { useEffect, useState } from 'react'
import { LuIndianRupee, LuShoppingBag, LuPackage, LuUsers, LuClock, LuLoader } from 'react-icons/lu'
import { getDashboardStats } from '../../services/api'
import './Dashboard.css'

const STATUS_CLASS = {
  pending:   'status-pending',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
  shipped:   'status-shipped',
}

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-icon-wrap" style={{ background: color + '20', color }}>
        <Icon size={22} />
      </div>
      <div className="stat-info">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {sub && <p className="stat-sub">{sub}</p>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setError('Server se connect nahi ho saka. Terminal mein "npm run server" chalao.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="admin-loading">
      <LuLoader size={20} className="spin" /> Loading dashboard...
    </div>
  )

  if (error) return (
    <div className="dashboard-error"><p>{error}</p></div>
  )

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">FreshKart store overview</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={LuIndianRupee} label="Total Revenue"  value={`₹${stats.totalRevenue.toLocaleString('en-IN')}`} color="#2d8653" sub="All time" />
        <StatCard icon={LuShoppingBag} label="Total Orders"   value={stats.totalOrders}   color="#0ea5e9" sub={`${stats.pendingOrders} pending`} />
        <StatCard icon={LuPackage}     label="Products"       value={stats.totalProducts} color="#f59e0b" sub="In catalogue" />
        <StatCard icon={LuUsers}       label="Customers"      value={stats.customers}     color="#8b5cf6" sub="Registered" />
      </div>

      <div className="dashboard-section">
        <h2 className="section-title"><LuClock size={17} /> Recent Orders</h2>
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', color: '#9ca3af', padding: 32 }}>No orders yet</td></tr>
              ) : stats.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>{o.user?.fullName || `User #${o.userId}`}</td>
                  <td>{o.items?.length || 0} item(s)</td>
                  <td><strong>₹{o.total}</strong></td>
                  <td><span className={`status-badge ${STATUS_CLASS[o.status] || ''}`}>{o.status}</span></td>
                  <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
