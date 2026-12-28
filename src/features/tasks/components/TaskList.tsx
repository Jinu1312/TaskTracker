import { useState, type ChangeEvent } from 'react'
import type { Task, TaskStatus } from '../types'
import {
  NO_TASKS_FOUND,
  TASK_FILTER_LABEL,
  TASK_FILTER_OPTIONS,
  type TaskFilter,
} from '../utility/constants/task-filter.constants'
import { TaskItem } from './TaskItem'

interface Props {
  tasks: Task[]
  onStatusChange: (id: string, status: TaskStatus) => void
  onDelete: (id: string) => void
}

export function TaskList({ tasks, onStatusChange, onDelete }: Props) {
  const [filter, setFilter] = useState<TaskFilter>('all')
  const visibleTasks = tasks.filter((task) => filter === 'all' || task.status === filter)

  function handleFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    const selected = TASK_FILTER_OPTIONS.find((option) => option.value === event.target.value)
    if (selected) setFilter(selected.value)
  }

  return (
    <>
      <label>
        {TASK_FILTER_LABEL}{' '}
        <select value={filter} onChange={handleFilterChange}>
          {TASK_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      {visibleTasks.length === 0 ? (
        <p>{NO_TASKS_FOUND}</p>
      ) : (
        <ul>
          {visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </>
  )
}
