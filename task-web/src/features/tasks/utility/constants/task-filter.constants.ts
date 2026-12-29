import type { TaskStatus } from '../../types'
import { TASK_STATUS_OPTIONS } from './task-status.constants'

export const TASK_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  ...TASK_STATUS_OPTIONS,
] as const satisfies readonly { value: TaskStatus | 'all'; label: string }[]

export type TaskFilter = (typeof TASK_FILTER_OPTIONS)[number]['value']

export const TASK_FILTER_LABEL = 'Status'
export const NO_TASKS_FOUND = 'No tasks found'
export const NO_TASKS_YET = 'No tasks yet. Click + to add your first task'
