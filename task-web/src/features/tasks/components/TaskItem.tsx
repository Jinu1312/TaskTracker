import { Calendar, CircleAlert, Lock, Pencil, Trash2 } from 'lucide-react'
import { useRef, useState, type CSSProperties } from 'react'
import { HistoryIcon } from '../../../assets/icons'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { taskHistoryLink } from '../../../lib/useRoute'
import type { Task, TaskStatus } from '../types'
import { CONFIRM_DONE, STATUS_LOCKED, TASK_STATUS_OPTIONS } from '../utility/constants/task-status.constants'
import { formatDueDate, isOverdue } from '../utility/due-date'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'

const LAST_STAGGERED_CARD = 8

interface Props {
  task: Task
  index: number
  showHistoryLink: boolean
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>
  onEdit: (task: Task) => void
  onDelete: (id: string) => Promise<void>
}

export function TaskItem({ task, index, showHistoryLink, onStatusChange, onEdit, onDelete }: Props) {
  const [confirmingDone, setConfirmingDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const requestRunning = useRef(false)
  const isLocked = task.status === 'done'
  const lockNoteId = `task-lock-${task.id}`

  // One request at a time per task. The controls stay enabled so they keep keyboard focus.
  async function run(action: () => Promise<void>) {
    if (requestRunning.current) return
    requestRunning.current = true
    setBusy(true)
    try {
      await action()
    } finally {
      requestRunning.current = false
      setBusy(false)
    }
  }

  function handleStatusChange(status: TaskStatus) {
    if (status === 'done') setConfirmingDone(true)
    else run(() => onStatusChange(task.id, status))
  }

  return (
    <li
      className="card task"
      aria-busy={busy}
      style={{ '--stagger': Math.min(index, LAST_STAGGERED_CARD) } as CSSProperties}
    >
      <div className="task-main">
        <p className="task-description">{task.description}</p>
        <div className="task-badges">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {task.dueDate && (
            <span className="task-due-date">
              <Calendar size={16} />
              Due <time dateTime={task.dueDate}>{formatDueDate(task.dueDate)}</time>
            </span>
          )}
          {isOverdue(task) && (
            <span className="task-badge overdue-badge">
              <CircleAlert size={16} />
              Overdue
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <select
          aria-label={`Status of ${task.description}`}
          aria-describedby={isLocked ? lockNoteId : undefined}
          value={task.status}
          disabled={isLocked}
          onChange={(event) => handleStatusChange(event.target.value as TaskStatus)}
        >
          {TASK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {showHistoryLink && (
          <a
            className="button-icon task-history-link"
            href={taskHistoryLink(task.id)}
            aria-label={`View history of ${task.description}`}
            title="View history"
          >
            <HistoryIcon />
          </a>
        )}
        <button className="button-icon" aria-label={`Edit ${task.description}`} onClick={() => onEdit(task)}>
          <Pencil size={18} />
        </button>
        <button
          className="button-icon button-icon-danger"
          aria-label={`Delete ${task.description}`}
          onClick={() => run(() => onDelete(task.id))}
        >
          <Trash2 size={18} />
        </button>
      </div>
      {isLocked && (
        <p id={lockNoteId} className="lock-note">
          <Lock size={14} />
          {STATUS_LOCKED}
        </p>
      )}
      {confirmingDone && (
        <ConfirmDialog
          {...CONFIRM_DONE}
          onClosed={(confirmed) => {
            setConfirmingDone(false)
            if (confirmed) run(() => onStatusChange(task.id, 'done'))
          }}
        />
      )}
    </li>
  )
}
