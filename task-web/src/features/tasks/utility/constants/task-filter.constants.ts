import type { TaskPriority, TaskStatus } from '../../types'
import { TASK_PRIORITY_OPTIONS } from './task-priority.constants'
import { TASK_STATUS_OPTIONS } from './task-status.constants'

export const TASK_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  ...TASK_STATUS_OPTIONS,
] as const satisfies readonly { value: TaskStatus | 'all'; label: string }[]

export const PRIORITY_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  ...TASK_PRIORITY_OPTIONS,
] as const satisfies readonly { value: TaskPriority | 'all'; label: string }[]

export interface TaskFilters {
  status: TaskStatus | 'all'
  priority: TaskPriority | 'all'
  overdueOnly: boolean
}

export const NO_FILTERS: TaskFilters = { status: 'all', priority: 'all', overdueOnly: false }

export const TASK_FILTER_LABEL = 'Status'
export const PRIORITY_FILTER_LABEL = 'Priority'
export const OVERDUE_FILTER_LABEL = 'Overdue only'
export const NO_TASKS_FOUND = 'No tasks found'
export const NO_TASKS_YET = 'No tasks yet. Click + to add your first task'
export const TASKS_NOT_LOADED = 'Something went wrong on our side. Try again in a moment.'

export const SEARCH_DELAY_MS = 300
/** The API rejects a longer term. */
export const SEARCH_MAX_LENGTH = 100
/** The API returns no more matches than this, and doesn't say when it left some out. */
export const SEARCH_RESULT_LIMIT = 50
export const SEARCH_LABEL = 'Search tasks'
export const SEARCH_CLEAR_LABEL = 'Clear search'
export const SEARCH_LIMIT_REACHED = `Showing the newest ${SEARCH_RESULT_LIMIT} matches. Type more to narrow them down.`
export const searchActiveMessage = (term: string) => `Searching for "${term}". Filters are paused.`
