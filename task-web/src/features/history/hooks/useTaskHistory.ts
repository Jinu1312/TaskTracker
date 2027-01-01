import { useEffect, useState } from 'react'
import { ApiError, useApi } from '../../../lib/useApi'
import type { TaskHistory } from '../types'
import { HISTORY_NOT_LOADED } from '../utility/constants/history.constants'
import { fetchTaskHistory } from '../utility/task-history'

type HistoryState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'missing' }
  | { status: 'ready'; history: TaskHistory }

/** Loads one task's history. Give the component a key of the task id, so another task starts from loading. */
export function useTaskHistory(taskId: string) {
  const request = useApi()
  const [state, setState] = useState<HistoryState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let outdated = false
    fetchTaskHistory(request, taskId)
      .then((history) => {
        if (!outdated) setState(history ? { status: 'ready', history } : { status: 'missing' })
      })
      .catch((error: unknown) => {
        if (outdated) return
        // Only the "can't reach the server" text is written for people; the rest can hold a status code.
        const isUnreachable = error instanceof ApiError && error.status === null
        setState({ status: 'failed', message: isUnreachable ? error.message : HISTORY_NOT_LOADED })
      })
    return () => {
      outdated = true
    }
  }, [request, taskId, attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((count) => count + 1)
  }

  return { state, retry }
}
