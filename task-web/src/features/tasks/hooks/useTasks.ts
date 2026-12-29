import { useEffect, useState } from 'react'
import { useApi } from '../../../lib/useApi'
import type { Task, TaskInput, TaskStatus } from '../types'

export function useTasks() {
  const request = useApi()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    request<Task[]>('/api/tasks')
      .then(setTasks)
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [request, attempt])

  function retryLoad() {
    setLoading(true)
    setLoadError('')
    setAttempt((count) => count + 1)
  }

  const replaceTask = (updated: Task) =>
    setTasks((all) => all.map((task) => (task.id === updated.id ? updated : task)))

  // These reject when the request fails, so the caller can say what went wrong where it happened.
  async function addTask(input: TaskInput) {
    const task = await request<Task>('/api/tasks', 'POST', input)
    setTasks((all) => [...all, task])
  }

  async function updateTask(id: string, input: TaskInput) {
    replaceTask(await request<Task>(`/api/tasks/${id}`, 'PUT', input))
  }

  async function changeStatus(id: string, status: TaskStatus) {
    replaceTask(await request<Task>(`/api/tasks/${id}/status`, 'PATCH', { status }))
  }

  async function deleteTask(id: string) {
    await request(`/api/tasks/${id}`, 'DELETE')
    setTasks((all) => all.filter((task) => task.id !== id))
  }

  return { tasks, loading, loadError, retryLoad, addTask, updateTask, changeStatus, deleteTask }
}
