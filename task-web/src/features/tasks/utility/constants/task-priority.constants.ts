import type { TaskPriority } from '../../types'

export const TASK_PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
] as const satisfies readonly { value: TaskPriority; label: string }[]

export const DEFAULT_TASK_PRIORITY: TaskPriority = 'medium'
