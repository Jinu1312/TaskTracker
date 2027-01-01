import { useEffect, useState } from 'react'
import { ApiError, useApi } from '../../../lib/useApi'
import type { Task, TaskInput, TaskStatus } from '../types'
import { NO_FILTERS, TASKS_NOT_LOADED, type TaskFilters } from '../utility/constants/task-filter.constants'
import { searchTasks } from '../utility/task-search'

function tasksPath({ status, priority, overdueOnly }: TaskFilters) {
  const query = new URLSearchParams()
  if (status !== 'all') query.set('status', status)
  if (priority !== 'all') query.set('priority', priority)
  if (overdueOnly) query.set('overdue', 'true')
  return query.size > 0 ? `/api/tasks?${query}` : '/api/tasks'
}

// Only the "can't reach the server" text is written for people; the rest can hold a status code.
const loadErrorMessage = (error: unknown) =>
  error instanceof ApiError && error.status === null ? error.message : TASKS_NOT_LOADED

export function useTasks() {
  const request = useApi()
  const [tasks, setTasks] = useState<Task[]>([])
  const [filters, setFilters] = useState(NO_FILTERS)
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // A slow answer to an earlier search or choice of filters must not replace a newer one.
    let outdated = false
    // The API can't search and filter together, so a search takes the place of the filters.
    const found = searchTerm ? searchTasks(request, searchTerm) : request<Task[]>(tasksPath(filters))
    found
      .then((loaded) => {
        if (outdated) return
        setTasks(loaded)
        setLoadError('')
      })
      .catch((error: unknown) => {
        if (!outdated) setLoadError(loadErrorMessage(error))
      })
      .finally(() => {
        if (!outdated) setLoading(false)
      })
    return () => {
      outdated = true
    }
  }, [request, filters, searchTerm, attempt])

  function showLoading() {
    setLoading(true)
    setLoadError('')
  }

  function changeFilters(changed: Partial<TaskFilters>) {
    showLoading()
    setFilters((current) => ({ ...current, ...changed }))
  }

  /** Call only with a term that differs from the current one: an unchanged term loads nothing. */
  function changeSearchTerm(term: string) {
    showLoading()
    setSearchTerm(term)
  }

  // Only the server decides which tasks match, so every change asks it again.
  const refresh = () => setAttempt((count) => count + 1)

  function retryLoad() {
    showLoading()
    refresh()
  }

  const replaceTask = (updated: Task) =>
    setTasks((all) => all.map((task) => (task.id === updated.id ? updated : task)))

  // These reject when the request fails, so the caller can say what went wrong where it happened.
  async function addTask(input: TaskInput) {
    await request<Task>('/api/tasks', 'POST', input)
    refresh()
  }

  async function updateTask(id: string, input: TaskInput) {
    replaceTask(await request<Task>(`/api/tasks/${id}`, 'PUT', input))
    refresh()
  }

  async function changeStatus(id: string, status: TaskStatus) {
    replaceTask(await request<Task>(`/api/tasks/${id}/status`, 'PATCH', { status }))
    refresh()
  }

  async function deleteTask(id: string) {
    await request(`/api/tasks/${id}`, 'DELETE')
    setTasks((all) => all.filter((task) => task.id !== id))
    refresh()
  }

  return {
    tasks,
    filters,
    changeFilters,
    searchTerm,
    changeSearchTerm,
    loading,
    loadError,
    retryLoad,
    addTask,
    updateTask,
    changeStatus,
    deleteTask,
  }
}
