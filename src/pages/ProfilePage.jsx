import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LuUser, LuMail, LuLock, LuSave, LuArrowLeft,
  LuEye, LuEyeOff, LuShoppingBag, LuLogOut,
} from 'react-icons/lu'
import Navbar from '../components/Navbar'
import { updateProfile, changePassword } from '../services/api'
import { useToast } from '../components/Toast'
import './ProfilePage.css'

function ProfilePage() {
  const navigate = useNavigate()
  const toast    = useToast()

  const raw  = localStorage.getItem('ecom_user')
  const user = raw ? JSON.parse(raw) : null

  /* ── Profile form ── */
  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    email:    user?.email    || '',
  })
  const [profileErrors,  setProfileErrors]  = useState({})
  const [profileLoading, setProfileLoading] = useState(false)

  /* ── Password form ── */
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  })
  const [pwdErrors,  setPwdErrors]  = useState({})
  const [pwdLoading, setPwdLoading] = useState(false)
  const [showPwd,    setShowPwd]    = useState({ current: false, new: false, confirm: false })

  if (!user) {
    return (
      <div style={{ minHeight: '100svh', background: '#f4f7f4' }}>
        <Navbar cartCount={0} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />
        <div className="profile-body">
          <div className="profile-empty">
            <p>Please sign in to view your profile.</p>
            <Link to="/login" className="profile-btn-primary">Sign In</Link>
          </div>
        </div>
      </div>
    )
  }

  /* ── Validate profile ── */
  function validateProfile(f) {
    const e = {}
    if (!f.fullName.trim())                               e.fullName = 'Name is required.'
    if (!f.email.trim())                                  e.email    = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email   = 'Enter a valid email.'
    return e
  }

  async function handleProfileSave(ev) {
    ev.preventDefault()
    const errs = validateProfile(profile)
    setProfileErrors(errs)
    if (Object.keys(errs).length > 0) return

    setProfileLoading(true)
    try {
      const updated = await updateProfile(user._id, {
        fullName: profile.fullName,
        email:    profile.email,
      })
      // Update localStorage
      const fresh = { ...user, fullName: updated.fullName, email: updated.email }
      localStorage.setItem('ecom_user', JSON.stringify(fresh))
      toast({ message: 'Profile updated successfully!', type: 'success' })
    } catch (err) {
      toast({ message: err.message || 'Update failed.', type: 'error' })
    } finally {
      setProfileLoading(false)
    }
  }

  /* ── Validate password ── */
  function validatePwd(f) {
    const e = {}
    if (!f.currentPassword)              e.currentPassword = 'Enter your current password.'
    if (!f.newPassword)                  e.newPassword     = 'Enter a new password.'
    else if (f.newPassword.length < 8)   e.newPassword     = 'Min. 8 characters.'
    else if (!/(?=.*[A-Z])(?=.*\d)/.test(f.newPassword))
                                         e.newPassword     = 'Include one uppercase letter and one number.'
    if (!f.confirmPassword)              e.confirmPassword = 'Confirm your new password.'
    else if (f.newPassword !== f.confirmPassword)
                                         e.confirmPassword = 'Passwords do not match.'
    return e
  }

  async function handlePasswordChange(ev) {
    ev.preventDefault()
    const errs = validatePwd(passwords)
    setPwdErrors(errs)
    if (Object.keys(errs).length > 0) return

    setPwdLoading(true)
    try {
      await changePassword(user._id, {
        currentPassword: passwords.currentPassword,
        newPassword:     passwords.newPassword,
      })
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast({ message: 'Password changed successfully!', type: 'success' })
    } catch (err) {
      toast({ message: err.message || 'Password change failed.', type: 'error' })
    } finally {
      setPwdLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('ecom_user')
    toast({ message: 'Logged out successfully.', type: 'info' })
    setTimeout(() => navigate('/login'), 800)
  }

  return (
    <div style={{ minHeight: '100svh', background: '#f4f7f4' }}>
      <Navbar cartCount={0} onCartOpen={() => {}} searchQuery="" onSearch={() => {}} />

      <div className="profile-body">
        {/* Back link */}
        <Link to="/" className="profile-back">
          <LuArrowLeft size={15} /> Back to Shop
        </Link>

        <div className="profile-grid">
          {/* ── Left — sidebar card ── */}
          <div className="profile-sidebar">
            <div className="profile-avatar">
              {user.fullName?.[0]?.toUpperCase() || 'U'}
            </div>
            <h2 className="profile-name">{user.fullName}</h2>
            <p className="profile-email-display">{user.email}</p>
            <span className="profile-role-badge">{user.role}</span>

            <nav className="profile-nav">
              <Link to="/my-orders" className="profile-nav-link">
                <LuShoppingBag size={16} /> My Orders
              </Link>
              <button className="profile-nav-link danger" onClick={handleLogout}>
                <LuLogOut size={16} /> Logout
              </button>
            </nav>
          </div>

          {/* ── Right — forms ── */}
          <div className="profile-forms">
            {/* Personal Info */}
            <div className="profile-card">
              <h3 className="profile-card-title">
                <LuUser size={17} /> Personal Information
              </h3>
              <form onSubmit={handleProfileSave} noValidate>
                <div className="profile-form-grid">
                  <div className="pf-group">
                    <label className="pf-label">Full Name</label>
                    <input
                      className={`pf-input ${profileErrors.fullName ? 'pf-error' : ''}`}
                      value={profile.fullName}
                      onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                      placeholder="Your full name"
                    />
                    {profileErrors.fullName && <span className="pf-error-msg">{profileErrors.fullName}</span>}
                  </div>

                  <div className="pf-group">
                    <label className="pf-label">
                      <LuMail size={13} /> Email Address
                    </label>
                    <input
                      type="email"
                      className={`pf-input ${profileErrors.email ? 'pf-error' : ''}`}
                      value={profile.email}
                      onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                      placeholder="your@email.com"
                    />
                    {profileErrors.email && <span className="pf-error-msg">{profileErrors.email}</span>}
                  </div>
                </div>

                <button type="submit" className="profile-btn-primary" disabled={profileLoading}>
                  {profileLoading
                    ? <span className="btn-spinner-sm" />
                    : <><LuSave size={15} /> Save Changes</>}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div className="profile-card">
              <h3 className="profile-card-title">
                <LuLock size={17} /> Change Password
              </h3>
              <form onSubmit={handlePasswordChange} noValidate>
                <div className="profile-form-grid single">
                  {/* Current password */}
                  <div className="pf-group">
                    <label className="pf-label">Current Password</label>
                    <div className="pf-input-wrap">
                      <input
                        type={showPwd.current ? 'text' : 'password'}
                        className={`pf-input has-eye ${pwdErrors.currentPassword ? 'pf-error' : ''}`}
                        value={passwords.currentPassword}
                        onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
                        placeholder="Your current password"
                        autoComplete="current-password"
                      />
                      <button type="button" className="pf-eye"
                        onClick={() => setShowPwd((s) => ({ ...s, current: !s.current }))}>
                        {showPwd.current ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                      </button>
                    </div>
                    {pwdErrors.currentPassword && <span className="pf-error-msg">{pwdErrors.currentPassword}</span>}
                  </div>

                  {/* New password */}
                  <div className="pf-group">
                    <label className="pf-label">New Password</label>
                    <div className="pf-input-wrap">
                      <input
                        type={showPwd.new ? 'text' : 'password'}
                        className={`pf-input has-eye ${pwdErrors.newPassword ? 'pf-error' : ''}`}
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                        placeholder="Min. 8 chars, 1 uppercase, 1 number"
                        autoComplete="new-password"
                      />
                      <button type="button" className="pf-eye"
                        onClick={() => setShowPwd((s) => ({ ...s, new: !s.new }))}>
                        {showPwd.new ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                      </button>
                    </div>
                    {pwdErrors.newPassword && <span className="pf-error-msg">{pwdErrors.newPassword}</span>}
                  </div>

                  {/* Confirm password */}
                  <div className="pf-group">
                    <label className="pf-label">Confirm New Password</label>
                    <div className="pf-input-wrap">
                      <input
                        type={showPwd.confirm ? 'text' : 'password'}
                        className={`pf-input has-eye ${pwdErrors.confirmPassword ? 'pf-error' : ''}`}
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
                        placeholder="Re-enter new password"
                        autoComplete="new-password"
                      />
                      <button type="button" className="pf-eye"
                        onClick={() => setShowPwd((s) => ({ ...s, confirm: !s.confirm }))}>
                        {showPwd.confirm ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                      </button>
                    </div>
                    {pwdErrors.confirmPassword && <span className="pf-error-msg">{pwdErrors.confirmPassword}</span>}
                  </div>
                </div>

                <button type="submit" className="profile-btn-primary" disabled={pwdLoading}>
                  {pwdLoading
                    ? <span className="btn-spinner-sm" />
                    : <><LuLock size={15} /> Update Password</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
