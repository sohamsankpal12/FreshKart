import { createContext, useContext, useState, useCallback } from 'react'
import { LuCircleCheck, LuCircleAlert, LuInfo, LuX } from 'react-icons/lu'
import './Toast.css'

// ── Context ───────────────────────────────────────────────────────────────────
const ToastContext = createContext(null)

export function useToast() {
  return useContext(ToastContext)
}

// ── Provider ──────────────────────────────────────────────────────────────────
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback(({ message, type = 'success', duration = 3000 }) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

// ── Container ─────────────────────────────────────────────────────────────────
const ICONS = {
  success: <LuCircleCheck size={18} />,
  error:   <LuCircleAlert size={18} />,
  info:    <LuInfo size={18} />,
}

function ToastContainer({ toasts, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} role="alert">
          <span className="toast-icon">{ICONS[t.type] || ICONS.info}</span>
          <span className="toast-message">{t.message}</span>
          <button className="toast-dismiss" onClick={() => onDismiss(t.id)} aria-label="Dismiss">
            <LuX size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
