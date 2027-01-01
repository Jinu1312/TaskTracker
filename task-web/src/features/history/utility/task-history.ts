import { ApiError, type useApi } from '../../../lib/useApi'
import type { TaskActivity, TaskHistory } from '../types'

const UNEXPECTED_FORMAT = 'The server sent the task history in an unexpected format. Try again later.'

function isTaskActivity(value: unknown): value is TaskActivity {
  if (typeof value !== 'object' || value === null) return false
  const { id, taskId, userId, action, details, at } = value as Record<keyof TaskActivity, unknown>
  return (
    [id, taskId, userId, action].every((text) => typeof text === 'string') &&
    (details === null || typeof details === 'string') &&
    typeof at === 'string' &&
    !Number.isNaN(Date.parse(at))
  )
}

function isHistoryTask(value: unknown): value is TaskHistory['task'] {
  if (typeof value !== 'object' || value === null) return false
  const { id, description } = value as Record<keyof TaskHistory['task'], unknown>
  return typeof id === 'string' && typeof description === 'string'
}

/** Null when the task doesn't exist, or isn't the user's own. */
export async function fetchTaskHistory(
  request: ReturnType<typeof useApi>,
  taskId: string,
): Promise<TaskHistory | null> {
  const taskPath = `/api/tasks/${encodeURIComponent(taskId)}`
  try {
    // The history endpoint answers [] for a task that doesn't exist, so only the task itself can tell.
    const [task, activities] = await Promise.all([
      request<unknown>(taskPath),
      request<unknown>(`${taskPath}/history`),
    ])
    if (!isHistoryTask(task) || !Array.isArray(activities) || !activities.every(isTaskActivity)) {
      throw new Error(UNEXPECTED_FORMAT)
    }
    return { task, activities }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
