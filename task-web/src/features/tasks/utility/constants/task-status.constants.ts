import type { TaskStatus } from '../../types'

export const TASK_STATUS_OPTIONS = [
  { value: 'todo', label: 'Todo' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
] as const satisfies readonly { value: TaskStatus; label: string }[]

export const STATUS_LOCKED = "Completed tasks can't be reopened"

export const CONFIRM_DONE = {
  title: 'Mark as done?',
  message: "This can't be undone.",
  confirmLabel: 'Mark as done',
}
