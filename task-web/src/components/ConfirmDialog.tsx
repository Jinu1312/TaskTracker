import { useRef } from 'react'
import { Modal } from './Modal'

interface Props {
  title: string
  message: string
  confirmLabel: string
  onClosed: (confirmed: boolean) => void
}

export function ConfirmDialog({ title, message, confirmLabel, onClosed }: Props) {
  const confirmed = useRef(false)

  return (
    <Modal title={title} variant="confirm" onClosed={() => onClosed(confirmed.current)}>
      {(close) => (
        <>
          <p>{message}</p>
          <div className="modal-actions">
            <button type="button" className="button-secondary" data-initial-focus onClick={close}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                confirmed.current = true
                close()
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
