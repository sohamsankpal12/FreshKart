import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LuEye, LuEyeOff } from 'react-icons/lu'
import AuthLayout from '../components/AuthLayout'
import { registerUser } from '../services/api'
import './AuthForm.css'

const initialState = { fullName: '', email: '', password: '', confirmPassword: '' }

function validate(fields) {
  const errors = {}
  if (!fields.fullName.trim())              errors.fullName = 'Full name is required.'
  else if (fields.fullName.trim().length < 2) errors.fullName = 'Name must be at least 2 characters.'
  if (!fields.email.trim())                 errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errors.email = 'Enter a valid email.'
  if (!fields.password)                     errors.password = 'Password is required.'
  else if (fields.password.length < 8)      errors.password = 'Min. 8 characters.'
  else if (!/(?=.*[A-Z])(?=.*\d)/.test(fields.password)) errors.password = 'Include one uppercase letter and one number.'
  if (!fields.confirmPassword)              errors.confirmPassword = 'Please confirm your password.'
  else if (fields.password !== fields.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

function RegisterPage() {
  const navigate = useNavigate()
  const [form,        setForm]        = useState(initialState)
  const [errors,      setErrors]      = useState({})
  const [showPwd,     setShowPwd]     = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitted,   setSubmitted]   = useState(false)
  const [loading,     setLoading]     = useState(false)

  function handleChange(e) {
    const updated = { ...form, [e.target.name]: e.target.value }
    setForm(updated)
    if (submitted) setErrors(validate(updated))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setLoading(true)
    try {
      await registerUser({ fullName: form.fullName, email: form.email, password: form.password })
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setErrors({ email: err.message || 'Registration failed.' })
    } finally {
      setLoading(false)
    }
  }

  const strength = (() => {
    const p = form.password
    if (!p) return null
    if (p.length < 6) return { label: 'Weak', level: 1 }
    if (p.length < 10 || !/(?=.*[A-Z])(?=.*\d)/.test(p)) return { label: 'Fair', level: 2 }
    if (/(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(p)) return { label: 'Strong', level: 4 }
    return { label: 'Good', level: 3 }
  })()

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Join FreshKart and shop fresh today"
      switchText="Already have an account?"
      switchLinkText="Sign in"
      switchLinkTo="/login"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className={`form-group ${errors.fullName ? 'has-error' : ''}`}>
          <label htmlFor="fullName" className="form-label">Full Name</label>
          <input id="fullName" type="text" name="fullName" className="form-input"
            placeholder="Jane Smith" value={form.fullName} onChange={handleChange} autoComplete="name" />
          {errors.fullName && <span className="form-error" role="alert">{errors.fullName}</span>}
        </div>

        <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="reg-email" className="form-label">Email Address</label>
          <input id="reg-email" type="email" name="email" className="form-input"
            placeholder="you@example.com" value={form.email} onChange={handleChange} autoComplete="email" />
          {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
        </div>

        <div className={`form-group ${errors.password ? 'has-error' : ''}`}>
          <label htmlFor="reg-password" className="form-label">Password</label>
          <div className="input-wrapper">
            <input id="reg-password" type={showPwd ? 'text' : 'password'} name="password"
              className="form-input has-toggle" placeholder="Min. 8 characters"
              value={form.password} onChange={handleChange} autoComplete="new-password" />
            <button type="button" className="toggle-visibility"
              onClick={() => setShowPwd((v) => !v)} aria-label={showPwd ? 'Hide' : 'Show'}>
              {showPwd ? <LuEyeOff size={18} /> : <LuEye size={18} />}
            </button>
          </div>
          {strength && (
            <div className="strength-bar">
              <div className={`strength-fill level-${strength.level}`} />
              <span className="strength-label">{strength.label}</span>
            </div>
          )}
          {errors.password && <span className="form-error" role="alert">{errors.password}</span>}
        </div>

        <div className={`form-group ${errors.confirmPassword ? 'has-error' : ''}`}>
          <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
          <div className="input-wrapper">
            <input id="confirmPassword" type={showConfirm ? 'text' : 'password'} name="confirmPassword"
              className="form-input has-toggle" placeholder="Re-enter your password"
              value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" />
            <button type="button" className="toggle-visibility"
              onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? 'Hide' : 'Show'}>
              {showConfirm ? <LuEyeOff size={18} /> : <LuEye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && <span className="form-error" role="alert">{errors.confirmPassword}</span>}
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <span className="btn-spinner" /> : 'Create Account'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
