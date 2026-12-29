import { Circle, CircleCheck, Clock } from 'lucide-react'
import type { TaskStatus } from '../types'

const ICONS = { todo: Circle, 'in-progress': Clock, done: CircleCheck } satisfies Record<TaskStatus, unknown>

export function StatusIcon({ status, size }: { status: TaskStatus; size: number }) {
  const Icon = ICONS[status]
  return <Icon size={size} />
}
