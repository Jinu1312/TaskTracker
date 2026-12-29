import { useState } from 'react'
import type { TaskStatus } from '../types'
import { TASK_STATUS_OPTIONS } from '../utility/constants/task-status.constants'
import { StatusIcon } from './StatusIcon'

export function StatusBadge({ status }: { status: TaskStatus }) {
  const [shownStatus, setShownStatus] = useState(status)
  const [changed, setChanged] = useState(false)

  // Only a change animates, not the badge's first appearance.
  if (status !== shownStatus) {
    setShownStatus(status)
    setChanged(true)
  }

  return (
    // The key restarts the animation on every change.
    <span key={status} className={`status-badge status-badge-${status}${changed ? ' status-badge-changed' : ''}`}>
      <StatusIcon status={status} size={16} />
      {TASK_STATUS_OPTIONS.find((option) => option.value === status)?.label}
    </span>
  )
}
