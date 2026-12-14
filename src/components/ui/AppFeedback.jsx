import { createContext, useCallback, useContext, useLayoutEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'

const AppFeedbackContext = createContext(null)

export function AppFeedbackProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('resolvedesk-theme') || 'light')
  const [toasts, setToasts] = useState([])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('resolvedesk-theme', theme)
  }, [theme])

  const dismissToast = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id))
  }, [])

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((items) => [...items, { id, message, type }].slice(-4))
    window.setTimeout(() => dismissToast(id), 3600)
  }, [dismissToast])

  return (
    <AppFeedbackContext.Provider value={{ theme, setTheme, notify }}>
      {children}
      <ToastViewport toasts={toasts} dismiss={dismissToast} />
    </AppFeedbackContext.Provider>
  )
}

export function useAppFeedback() {
  const context = useContext(AppFeedbackContext)
  if (!context) throw new Error('useAppFeedback must be used within AppFeedbackProvider')
  return context
}

function ToastViewport({ toasts, dismiss }) {
  const reduceMotion = useReducedMotion()
  const icons = { success: CheckCircle2, error: XCircle, info: Info }
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.type] || Info
          return (
            <motion.div key={toast.id} initial={reduceMotion ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: 16 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="pointer-events-auto flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${toast.type === 'error' ? 'bg-rose-50 text-rose-600' : toast.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-accent'}`}><Icon size={16} /></span>
              <p className="flex-1 text-xs font-medium text-slate-700">{toast.message}</p>
              <button onClick={() => dismiss(toast.id)} aria-label="Dismiss notification" className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={14} /></button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
