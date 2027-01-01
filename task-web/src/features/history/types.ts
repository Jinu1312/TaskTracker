import type { Task } from '../tasks/types'

export interface TaskActivity {
  id: string
  taskId: string
  /** The identity provider's id of whoever made the change. The API doesn't send a name. */
  userId: string
  /** Free text from the API, today "created" or "status changed". */
  action: string
  /** The new value only: the description of a created task, or a status such as "InProgress". */
  details: string | null
  /** ISO 8601 date-time in UTC. */
  at: string
}

export interface TaskHistory {
  task: Pick<Task, 'id' | 'description'>
  /** Newest first. */
  activities: TaskActivity[]
}
