import type { Task } from '../types'

// The API stores a moment in time, but people pick a day. A task is due at the end of that day
// in the user's own timezone, so one due today isn't overdue until tomorrow.
export function dayToDueDate(day: string): string | null {
  return day ? new Date(`${day}T23:59:59.999`).toISOString() : null
}

/** The user's local day as yyyy-mm-dd, the only format a date input accepts. */
export function dueDateToDay(dueDate: string | null): string {
  if (!dueDate) return ''
  const date = new Date(dueDate)
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** The due day as the user's own locale writes it. */
export function formatDueDate(dueDate: string): string {
  return new Date(dueDate).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

// The same rule as the API's overdue filter, so the badge and the filter agree.
export function isOverdue({ dueDate, status }: Pick<Task, 'dueDate' | 'status'>): boolean {
  return dueDate !== null && status !== 'done' && new Date(dueDate).getTime() < Date.now()
}
