import { Calendar, CircleAlert, Flag, ListTodo, Lock, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { SaveButton } from '../../../components/SaveButton'
import type { Task, TaskInput, TaskPriority, TaskStatus } from '../types'
import { DEFAULT_TASK_PRIORITY, TASK_PRIORITY_OPTIONS } from '../utility/constants/task-priority.constants'
import { CONFIRM_DONE, STATUS_LOCKED, TASK_STATUS_OPTIONS } from '../utility/constants/task-status.constants'
import { dayToDueDate, dueDateToDay } from '../utility/due-date'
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
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? DEFAULT_TASK_PRIORITY)
  const savedDueDay = dueDateToDay(task?.dueDate ?? null)
  const [dueDay, setDueDay] = useState(savedDueDay)
  const [dueDayError, setDueDayError] = useState('')
  const [titleError, setTitleError] = useState('')
  const [confirmingDone, setConfirmingDone] = useState(false)
  const titleInput = useRef<HTMLInputElement>(null)
  const dueDayInput = useRef<HTMLInputElement>(null)
  const isLocked = task?.status === 'done'

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!title.trim()) {
      setTitleError('Enter a task title')
      titleInput.current?.focus()
      return
    }
    // A half-typed date reads as empty, so without this it would be saved as no due date.
    if (dueDayInput.current?.validity.badInput) {
      setDueDayError('Enter a full date, or clear it')
      dueDayInput.current.focus()
      return
    }
    if (status === 'done' && !isLocked) setConfirmingDone(true)
    else save()
  }

  function save() {
    // An unchanged day keeps its stored time, which another client may have set.
    const dueDate = task && dueDay === savedDueDay ? task.dueDate : dayToDueDate(dueDay)
    onSave({ description: title.trim(), status, priority, dueDate })
  }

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

        <div className="field">
          <label htmlFor="task-priority">Priority</label>
          <div className="input-with-icon">
            <Flag size={18} />
            <select
              id="task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
            >
              {TASK_PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="task-due-date">Due date (optional)</label>
          <div className="input-with-icon">
            <Calendar size={18} />
            <input
              ref={dueDayInput}
              id="task-due-date"
              type="date"
              max="9999-12-31"
              value={dueDay}
              aria-invalid={Boolean(dueDayError)}
              aria-describedby={dueDayError ? 'task-due-date-error' : undefined}
              onChange={(event) => {
                setDueDay(event.target.value)
                setDueDayError('')
              }}
            />
          </div>
          {dueDayError && (
            <p id="task-due-date-error" className="field-error">
              <CircleAlert size={16} />
              {dueDayError}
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
