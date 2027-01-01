import type { useApi } from '../../../lib/useApi'
import type { Task } from '../types'
import { TASK_PRIORITY_OPTIONS } from './constants/task-priority.constants'
import { TASK_STATUS_OPTIONS } from './constants/task-status.constants'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  const { id, description, status, priority, dueDate } = value as Record<keyof Task, unknown>
  return (
    typeof id === 'string' &&
    typeof description === 'string' &&
    TASK_STATUS_OPTIONS.some((option) => option.value === status) &&
    TASK_PRIORITY_OPTIONS.some((option) => option.value === priority) &&
    (dueDate === null || (typeof dueDate === 'string' && !Number.isNaN(Date.parse(dueDate))))
  )
}

/** The term must not be blank: the API answers 400 to an empty q. */
export async function searchTasks(request: ReturnType<typeof useApi>, term: string): Promise<Task[]> {
  const body = await request<unknown>(`/api/tasks/search?${new URLSearchParams({ q: term })}`)
  if (!Array.isArray(body) || !body.every(isTask)) {
    throw new Error('The server sent search results in an unexpected format. Try again later.')
  }
  return body
}
