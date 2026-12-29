import { CircleAlert, ListTodo, Lock, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { SaveButton } from '../../../components/SaveButton'
import type { Task, TaskInput, TaskStatus } from '../types'
import { CONFIRM_DONE, STATUS_LOCKED, TASK_STATUS_OPTIONS } from '../utility/constants/task-status.constants'
import { StatusIcon } from './StatusIcon'

const TITLE_MAX_LENGTH = 500

interface Props {
  task?: Task
  saving: boolean
  saveError: string
  onSave: (input: TaskInput) => void
  onCancel: () => void
}

export function TaskForm({ task, saving, saveError, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo')
  const [titleError, setTitleError] = useState('')
  const [confirmingDone, setConfirmingDone] = useState(false)
  const titleInput = useRef<HTMLInputElement>(null)
  const isLocked = task?.status === 'done'

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!title.trim()) {
      setTitleError('Enter a task title')
      titleInput.current?.focus()
      return
    }
    if (status === 'done' && !isLocked) setConfirmingDone(true)
    else save()
  }

  const save = () => onSave({ description: title.trim(), status })

  return (
    <>
      <form className="drawer-form" noValidate onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="task-title">Task title</label>
          <div className="input-with-icon">
            <ListTodo size={18} />
            <input
              ref={titleInput}
              id="task-title"
              data-initial-focus
              required
              maxLength={TITLE_MAX_LENGTH}
              placeholder="What needs doing?"
              value={title}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? 'task-title-error' : undefined}
              onChange={(event) => {
                setTitle(event.target.value)
                setTitleError('')
              }}
            />
          </div>
          {titleError && (
            <p id="task-title-error" className="field-error">
              <CircleAlert size={16} />
              {titleError}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="task-status">Status</label>
          <div className={`input-with-icon status-field-${status}`}>
            <StatusIcon status={status} size={18} />
            <select
              id="task-status"
              value={status}
              disabled={isLocked}
              aria-describedby={isLocked ? 'task-status-lock' : undefined}
              onChange={(event) => setStatus(event.target.value as TaskStatus)}
            >
              {TASK_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {isLocked && (
            <p id="task-status-lock" className="lock-note">
              <Lock size={14} />
              {STATUS_LOCKED}
            </p>
          )}
        </div>

        {saveError && (
          <p className="alert" role="alert">
            {saveError}
          </p>
        )}

        <div className="modal-actions drawer-actions">
          <button type="button" className="button-secondary" disabled={saving} onClick={onCancel}>
            <X size={20} />
            Cancel
          </button>
          <SaveButton saving={saving} />
        </div>
      </form>

      {confirmingDone && (
        <ConfirmDialog
          {...CONFIRM_DONE}
          onClosed={(confirmed) => {
            setConfirmingDone(false)
            if (confirmed) save()
          }}
        />
      )}
    </>
  )
}
