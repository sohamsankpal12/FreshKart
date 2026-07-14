import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { LuEye, LuEyeOff, LuCircleCheck, LuCircleAlert } from 'react-icons/lu'
import AuthLayout from '../components/AuthLayout'
import { loginUser } from '../services/api'
import './AuthForm.css'

const initialState = { email: '', password: '' }

function validate(fields) {
  const errors = {}
  if (!fields.email.trim()) errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errors.email = 'Enter a valid email.'
  if (!fields.password) errors.password = 'Password is required.'
  return errors
}

function LoginPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const justRegistered = location.state?.registered === true

  const [form,      setForm]      = useState(initialState)
  const [errors,    setErrors]    = useState({})
  const [showPwd,   setShowPwd]   = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [authError, setAuthError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    const updated = { ...form, [name]: value }
    setForm(updated)
    setAuthError('')
    if (submitted) setErrors(validate(updated))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)
    setAuthError('')
    try {
      const user = await loginUser({ email: form.email, password: form.password })
      if (!user) { setAuthError('Invalid email or password.'); return }
      const { password: _pw, ...safeUser } = user
      localStorage.setItem('ecom_user', JSON.stringify(safeUser))
      user.role === 'admin' ? navigate('/admin') : navigate('/')
    } catch {
      setAuthError('Not connected to Server. run "npm run server"')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your FreshKart account"
      switchText="Don't have an account?"
      switchLinkText="Create one"
      switchLinkTo="/register"
    >
      {justRegistered && (
        <div className="alert alert-success" role="status">
          <LuCircleCheck size={15} /> Account created — you can now sign in.
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {authError && (
          <div className="alert alert-error" role="alert">
            <LuCircleAlert size={15} /> {authError}
          </div>
        )}

        <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="login-email" className="form-label">Email Address</label>
          <input id="login-email" type="email" name="email" className="form-input"
            placeholder="you@example.com" value={form.email}
            onChange={handleChange} autoComplete="email" />
          {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
        </div>

        <div className={`form-group ${errors.password ? 'has-error' : ''}`}>
          <div className="label-row">
            <label htmlFor="login-password" className="form-label">Password</label>
            <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
          </div>
          <div className="input-wrapper">
            <input id="login-password" type={showPwd ? 'text' : 'password'} name="password"
              className="form-input has-toggle" placeholder="Enter your password"
              value={form.password} onChange={handleChange} autoComplete="current-password" />
            <button type="button" className="toggle-visibility"
              onClick={() => setShowPwd((v) => !v)}
              aria-label={showPwd ? 'Hide' : 'Show'}>
              {showPwd ? <LuEyeOff size={18} /> : <LuEye size={18} />}
            </button>
          </div>
          {errors.password && <span className="form-error" role="alert">{errors.password}</span>}
        </div>

        <div className="form-group checkbox-group">
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <span className="btn-spinner" /> : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
