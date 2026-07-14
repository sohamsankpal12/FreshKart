import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage              from './pages/HomePage'
import RegisterPage          from './pages/RegisterPage'
import LoginPage             from './pages/LoginPage'
import CheckoutPage          from './pages/CheckoutPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import MyOrdersPage          from './pages/MyOrdersPage'
import ProfilePage           from './pages/ProfilePage'
import ProtectedRoute        from './components/ProtectedRoute'
import AdminLayout           from './pages/admin/AdminLayout'
import Dashboard             from './pages/admin/Dashboard'
import ProductsPage          from './pages/admin/ProductsPage'
import OrdersPage            from './pages/admin/OrdersPage'
import UsersPage             from './pages/admin/UsersPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"                   element={<HomePage />} />
        <Route path="/register"           element={<RegisterPage />} />
        <Route path="/login"              element={<LoginPage />} />
        <Route path="/checkout"           element={<CheckoutPage />} />
        <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
        <Route path="/my-orders"          element={<MyOrdersPage />} />
        <Route path="/profile"            element={<ProfilePage />} />

        {/* Admin — protected */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Routes>
                  <Route index           element={<Dashboard />} />
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="orders"   element={<OrdersPage />} />
                  <Route path="users"    element={<UsersPage />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
