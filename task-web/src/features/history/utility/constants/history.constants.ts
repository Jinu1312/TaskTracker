export const HISTORY_TITLE = 'History'
export const ALL_TASKS_HISTORY = 'All task history'
export const HISTORY_LOADING = 'Loading history'
export const NO_HISTORY_YET = 'No history yet'
export const HISTORY_NOT_LOADED_TITLE = "The history couldn't be loaded"
export const HISTORY_NOT_LOADED = 'Something went wrong on our side. Try again in a moment.'
export const TRY_AGAIN = 'Try again'

export const TASK_MISSING_TITLE = "We can't find this task"
export const TASK_MISSING = 'It may have been deleted, or the link may be wrong.'

export const HISTORY_COVERAGE =
  'History records when a task is created and when its status is changed from the task list. Changes made in the edit form and previous values are not recorded.'
/** The API returns no more entries than this, and doesn't say when it left some out. */
export const HISTORY_LIMIT = 50
export const HISTORY_LIMIT_REACHED = `Showing the latest ${HISTORY_LIMIT} changes.`

/** Keyed by the action text the API stores. */
export const ACTIVITY_TEXT: ReadonlyMap<string, { title: string; detailsLabel: string }> = new Map([
  ['created', { title: 'Task created', detailsLabel: 'Description' }],
  ['status changed', { title: 'Status changed', detailsLabel: 'New status' }],
])
export const OTHER_DETAILS_LABEL = 'Details'

/** History stores the API's own status names, not the "in-progress" form that tasks use. */
export const STATUS_NAMES: ReadonlyMap<string, string> = new Map([
  ['Todo', 'Todo'],
  ['InProgress', 'In Progress'],
  ['Done', 'Done'],
])

export const CHANGED_BY_YOU = 'You'
export const CHANGED_BY_OTHER = 'Another user'
