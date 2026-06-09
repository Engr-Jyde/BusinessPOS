import { createContext, useContext, useState, useCallback } from 'react'
import { Check, X, AlertTriangle, Info } from 'lucide-react'

const ToastContext = createContext(null)

export function useToast() {
  return useContext(ToastContext)
}

const icons = {
  success: Check,
  error: X,
  warning: AlertTriangle,
  info: Info,
}

const styles = {
  success: 'bg-green-600 text-white',
  error: 'bg-destructive text-white',
  warning: 'bg-yellow-500 text-white',
  info: 'bg-primary text-primary-foreground',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = useCallback(({ title, type = 'success', duration = 3000 }) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, title, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, duration)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[100] space-y-2 pointer-events-none">
        {toasts.map(t => {
          const Icon = icons[t.type] || Check
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-right ${styles[t.type]}`}
              onClick={() => dismiss(t.id)}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.title}</span>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
