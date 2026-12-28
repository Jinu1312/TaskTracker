import { useEffect, useState } from 'react'
import { useApi } from '../../../lib/useApi'
import type { Task, TaskStatus } from '../types'

export function useTasks() {
  const request = useApi()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const showError = (error: Error) => setError(error.message)

  useEffect(() => {
    request<Task[]>('/api/tasks')
      .then(setTasks)
      .catch((error: Error) => setError(error.message))
      .finally(() => setLoading(false))
  }, [request])

  function addTask(description: string) {
    setError('')
    request<Task>('/api/tasks', 'POST', { description })
      .then((task) => setTasks((all) => [...all, task]))
      .catch(showError)
  }

  function changeStatus(id: string, status: TaskStatus) {
    setError('')
    request<Task>(`/api/tasks/${id}/status`, 'PATCH', { status })
      .then((updated) => setTasks((all) => all.map((task) => (task.id === id ? updated : task))))
      .catch(showError)
  }

  function deleteTask(id: string) {
    setError('')
    request(`/api/tasks/${id}`, 'DELETE')
      .then(() => setTasks((all) => all.filter((task) => task.id !== id)))
      .catch(showError)
  }

  return { tasks, loading, error, addTask, changeStatus, deleteTask }
}
