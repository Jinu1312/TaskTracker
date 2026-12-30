import type { useApi } from '../../../lib/useApi'
import type { TaskStats } from '../types'

const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0

function isTaskStats(body: unknown): body is TaskStats {
  if (typeof body !== 'object' || body === null) return false
  const { todo, inProgress, done, overdue } = body as Record<keyof TaskStats, unknown>
  return [todo, inProgress, done, overdue].every(isCount)
}

export async function fetchTaskStats(request: ReturnType<typeof useApi>): Promise<TaskStats> {
  const body = await request<unknown>('/api/tasks/stats')
  if (!isTaskStats(body)) throw new Error('The server sent task counts in an unexpected format. Try again later.')
  return body
}
