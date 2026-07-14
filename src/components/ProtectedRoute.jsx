import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {
  const raw  = localStorage.getItem('ecom_user')
  const user = raw ? JSON.parse(raw) : null
  if (!user)                 return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default ProtectedRoute
