import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import './modal.css'

interface Props {
  title: string
  variant: 'drawer' | 'confirm'
  /** Ignores Esc, the backdrop and the close icon while a save is running. */
  busy?: boolean
  /** Called once the closing animation has finished; the parent then stops rendering the modal. */
  onClosed: () => void
  children: (close: () => void) => ReactNode
}

// Native <dialog>: showModal() makes the page behind inert, which keeps focus inside,
// and close() returns focus to the control that opened it.
export function Modal({ title, variant, busy = false, onClosed, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    if (!element || element.open) return
    element.showModal()
    element.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
  }, [])

  const close = () => setClosing(true)
  const dismiss = () => {
    if (!busy) close()
  }

  // React bubbles these events from a modal nested in this one, hence the target checks.
  return (
    <dialog
      ref={dialog}
      role={variant === 'confirm' ? 'alertdialog' : undefined}
      className={`modal modal-${variant}${closing ? ' modal-closing' : ''}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        dismiss()
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget && !event.pseudoElement) {
          event.currentTarget.close()
        }
      }}
      onClose={(event) => {
        if (event.target === event.currentTarget) onClosed()
      }}
    >
      <div className="modal-content">
        <header className="modal-header">
          <h2 id={titleId}>{title}</h2>
          {variant === 'drawer' && (
            <button type="button" className="button-icon" aria-label="Close" onClick={dismiss}>
              <X size={20} />
            </button>
          )}
        </header>
        {children(close)}
      </div>
    </dialog>
  )
}
