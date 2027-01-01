import { useSyncExternalStore } from 'react'

export type Route =
  | { page: 'tasks' }
  | { page: 'history' }
  | { page: 'task-history'; taskId: string }

// Routes live after the #, so a refresh or a shared link works on any host without a rewrite rule.
export const TASKS_LINK = '#/'
export const HISTORY_LINK = '#/history'
export const taskHistoryLink = (taskId: string) => `${HISTORY_LINK}/${encodeURIComponent(taskId)}`

function decodeSegment(segment: string) {
  try {
    return decodeURIComponent(segment)
  } catch {
    // A hand-edited address can hold a broken escape such as %zz. As an id it just isn't found.
    return segment
  }
}

/** Any address that isn't a known page shows the tasks. */
function parseRoute(hash: string): Route {
  const [page, taskId, ...rest] = hash.replace(/^#\/?/, '').split('/')
  if (page !== 'history' || rest.length > 0) return { page: 'tasks' }
  return taskId ? { page: 'task-history', taskId: decodeSegment(taskId) } : { page: 'history' }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, () => window.location.hash))
}
