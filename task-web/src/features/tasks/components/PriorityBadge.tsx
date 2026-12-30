import { Flag } from 'lucide-react'
import type { TaskPriority } from '../types'
import { TASK_PRIORITY_OPTIONS } from '../utility/constants/task-priority.constants'

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={`task-badge priority-badge-${priority}`}>
      <Flag size={16} />
      <span className="visually-hidden">Priority:</span>
      {TASK_PRIORITY_OPTIONS.find((option) => option.value === priority)?.label}
    </span>
  )
}
