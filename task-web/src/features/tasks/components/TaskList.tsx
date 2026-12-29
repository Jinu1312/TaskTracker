import { Funnel } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { EmptyTasksIllustration } from '../../../assets/EmptyTasksIllustration'
import type { Task, TaskStatus } from '../types'
import {
  NO_TASKS_FOUND,
  NO_TASKS_YET,
  TASK_FILTER_LABEL,
  TASK_FILTER_OPTIONS,
  type TaskFilter,
} from '../utility/constants/task-filter.constants'
import { TaskItem } from './TaskItem'

interface Props {
  tasks: Task[]
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>
  onEdit: (task: Task) => void
  onDelete: (id: string) => Promise<void>
}

export function TaskList({ tasks, onStatusChange, onEdit, onDelete }: Props) {
  const [filter, setFilter] = useState<TaskFilter>('all')
  const visibleTasks = tasks.filter((task) => filter === 'all' || task.status === filter)

  function handleFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    const selected = TASK_FILTER_OPTIONS.find((option) => option.value === event.target.value)
    if (selected) setFilter(selected.value)
  }

  return (
    <section className="task-section" aria-labelledby="task-list-title">
      <div className="task-list-header">
        <h2 id="task-list-title">Tasks</h2>
        <label className="task-filter">
          <Funnel size={18} />
          {TASK_FILTER_LABEL}
          <select value={filter} onChange={handleFilterChange}>
            {TASK_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {visibleTasks.length === 0 ? (
        <div className="card task-list-empty">
          <EmptyTasksIllustration />
          <p>{tasks.length === 0 ? NO_TASKS_YET : NO_TASKS_FOUND}</p>
        </div>
      ) : (
        <ul className="task-list">
          {visibleTasks.map((task, index) => (
            <TaskItem
              key={task.id}
              task={task}
              index={index}
              onStatusChange={onStatusChange}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
