import { useEffect, useState } from 'react'
import { LuLoader, LuUsers, LuTrash2, LuX } from 'react-icons/lu'
import { getUsers, deleteUser } from '../../services/api'

export default function UsersPage() {
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [deleting, setDeleting] = useState(null)
  const [saving,   setSaving]   = useState(false)

  function load() { setLoading(true); getUsers().then(setUsers).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  async function handleDelete() {
    setSaving(true)
    try { await deleteUser(deleting.id); load(); setDeleting(null) }
    finally { setSaving(false) }
  }

  return (
    <div style={{ padding: '0 0 40px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{users.length} registered users</p>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading"><LuLoader size={20} className="spin" /> Loading users...</div>
      ) : (
        <div style={{ padding: '0 28px' }}>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan="5"><div className="empty-state"><LuUsers size={40} /><p>No users found</p></div></td></tr>
                ) : users.map((user) => (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 600 }}>{user.fullName}</td>
                    <td style={{ color: '#6b7280' }}>{user.email}</td>
                    <td>
                      <span className="status-badge" style={{
                        background: user.role === 'admin' ? '#fee2e2' : '#e0f2fe',
                        color:      user.role === 'admin' ? '#991b1b' : '#0369a1',
                      }}>{user.role}</span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn-icon btn-icon-danger" onClick={() => setDeleting(user)}>
                        <LuTrash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {deleting && (
        <div className="modal-overlay-admin">
          <div className="modal-box-admin">
            <div className="modal-admin-header">
              <h2 className="modal-admin-title">Delete User</h2>
              <button className="btn-icon" onClick={() => setDeleting(null)}><LuX size={16} /></button>
            </div>
            <div className="modal-admin-body">
              <p style={{ color: '#374151', fontSize: 15 }}>
                Are you sure you want to delete <strong>"{deleting.fullName}"</strong>? This cannot be undone.
              </p>
            </div>
            <div className="modal-admin-footer">
              <button className="btn-admin-cancel" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn-admin-danger" onClick={handleDelete} disabled={saving}>
                {saving ? <LuLoader size={14} className="spin" /> : <LuTrash2 size={14} />} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
