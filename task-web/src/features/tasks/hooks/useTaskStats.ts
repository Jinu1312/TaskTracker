import { useCallback, useEffect, useState } from 'react'
import { useApi } from '../../../lib/useApi'
import type { TaskStats } from '../types'
import { fetchTaskStats } from '../utility/task-stats'

export function useTaskStats() {
  const request = useApi()
  const [stats, setStats] = useState<TaskStats | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // A slow answer must not replace the counts from a later refresh.
    let outdated = false
    fetchTaskStats(request)
      .then((counts) => {
        if (outdated) return
        setStats(counts)
        setError('')
      })
      .catch((failure: Error) => {
        if (outdated) return
        // Old counts would look current, so they go when a refresh fails.
        setStats(null)
        setError(failure.message)
      })
    return () => {
      outdated = true
    }
  }, [request, attempt])

  // Counts already shown stay in place until the new ones arrive; after an error it shows loading.
  const refresh = useCallback(() => {
    setError('')
    setAttempt((count) => count + 1)
  }, [])

  return { stats, loading: !stats && !error, error, ready: stats !== null, refresh }
}
