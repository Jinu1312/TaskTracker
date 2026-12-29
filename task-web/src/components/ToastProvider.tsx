import { CircleAlert, CircleCheck } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastKind } from '../lib/toast'
import './toast.css'

const VISIBLE_MS = 5000

interface Toast {
  id: number
  kind: ToastKind
  message: string
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const container = useRef<HTMLDivElement>(null)

  const showToast = useCallback((kind: ToastKind, message: string) => {
    const id = nextId.current++
    setToasts((all) => [...all, { id, kind, message }])
    setTimeout(() => setToasts((all) => all.filter((toast) => toast.id !== id)), VISIBLE_MS)
  }, [])

  // An open <dialog> covers everything outside the browser's top layer, and that layer
  // stacks in opening order, so the popover is reopened to stay above a newer dialog.
  useEffect(() => {
    const element = container.current
    if (!element) return
    if (element.matches(':popover-open')) element.hidePopover()
    if (toasts.length > 0) element.showPopover()
  }, [toasts])

  return (
    <ToastContext value={showToast}>
      {children}
      <p className="visually-hidden" role="status">
        {toasts.at(-1)?.message}
      </p>
      <div ref={container} className="toasts" popover="manual" aria-hidden="true">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.kind}`}>
            {toast.kind === 'success' ? <CircleCheck size={20} /> : <CircleAlert size={20} />}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext>
  )
}
