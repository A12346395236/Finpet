import { createPortal } from 'react-dom'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { CheckCircle2, AlertCircle, X, LoaderCircle } from 'lucide-react'

const ToastContext = createContext(() => {})
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())
  const dismiss = useCallback(id => { clearTimeout(timers.current.get(id)); timers.current.delete(id); setToasts(items => items.filter(t => t.id !== id)) }, [])
  const notify = useCallback((text, type = 'success') => {
    const id = crypto.randomUUID()
    setToasts(items => [...items.slice(-2), { id, text, type }])
    timers.current.set(id, setTimeout(() => dismiss(id), 6000))
  }, [dismiss])
  useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear() }, [])
  return <ToastContext.Provider value={notify}>{children}{createPortal(<div className="toast-stack" aria-label="操作通知">{toasts.map(toast => <div className={`toast toast-${toast.type}`} role="status" key={toast.id}>{toast.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}<span>{toast.text}</span><button className="icon-button" aria-label="關閉通知" onClick={() => dismiss(toast.id)}><X size={16} /></button></div>)}</div>, document.body)}</ToastContext.Provider>
}
export const useToast = () => useContext(ToastContext)
export function useFeedback() {
  const notify = useToast()
  const [message, setMessage] = useState('')
  return [message, useCallback(text => { setMessage(text); notify(text) }, [notify])]
}
export function Busy({ text = '正在處理本機檔案…' }) { return <p className="busy-status" role="status"><LoaderCircle size={17} className="spin" />{text}</p> }
export function PlatformSkeleton() {
  return <section className="route-skeleton" aria-busy="true" aria-label="正在載入頁面"><span className="sr-only" role="status">正在載入頁面內容…</span><div className="skeleton skeleton-title" /><div className="skeleton skeleton-subtitle" /><div className="skeleton skeleton-banner" /><div className="skeleton-grid">{[1, 2, 3].map(n => <div key={n} className="skeleton skeleton-card" />)}</div></section>
}
