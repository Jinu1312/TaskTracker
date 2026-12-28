import { useState } from 'react'
import type { Task, TaskStatus } from '../types'

const sampleTasks: Task[] = [
  { id: '1', description: 'Buy groceries', status: 'todo' },
]

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(sampleTasks)

  function addTask(description: string) {
    setTasks((currentTasks) => [
      ...currentTasks,
      { id: crypto.randomUUID(), description, status: 'todo' },
    ])
  }

  function changeStatus(id: string, status: TaskStatus) {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === id ? { ...task, status } : task)),
    )
  }

  return { tasks, addTask, changeStatus }
}
