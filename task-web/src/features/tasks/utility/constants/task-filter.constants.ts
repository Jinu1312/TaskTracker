import type { TaskStatus } from '../../types'

export const TASK_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
] as const satisfies readonly { value: TaskStatus | 'all'; label: string }[]

export type TaskFilter = (typeof TASK_FILTER_OPTIONS)[number]['value']

export const TASK_FILTER_LABEL = 'Status'
export const NO_TASKS_FOUND = 'No tasks found'
