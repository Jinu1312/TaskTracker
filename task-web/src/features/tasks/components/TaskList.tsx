import { CircleAlert, Funnel, RotateCw } from 'lucide-react'
import { EmptyTasksIllustration } from '../../../assets/EmptyTasksIllustration'
import type { Task, TaskStatus } from '../types'
import {
  NO_TASKS_FOUND,
  NO_TASKS_YET,
  OVERDUE_FILTER_LABEL,
  PRIORITY_FILTER_LABEL,
  PRIORITY_FILTER_OPTIONS,
  TASK_FILTER_LABEL,
  TASK_FILTER_OPTIONS,
  type TaskFilters,
} from '../utility/constants/task-filter.constants'
import { TaskItem } from './TaskItem'
import { TaskSkeletons } from './TaskSkeletons'

interface Props {
  tasks: Task[]
  filters: TaskFilters
  onFiltersChange: (changed: Partial<TaskFilters>) => void
  loading: boolean
  loadError: string
  onRetry: () => void
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>
  onEdit: (task: Task) => void
  onDelete: (id: string) => Promise<void>
}

export function TaskList({
  tasks,
  filters,
  onFiltersChange,
  loading,
  loadError,
  onRetry,
  onStatusChange,
  onEdit,
  onDelete,
}: Props) {
  const isFiltered = filters.status !== 'all' || filters.priority !== 'all' || filters.overdueOnly

  return (
    <section className="task-section" aria-labelledby="task-list-title">
      <div className="task-list-header">
        <h2 id="task-list-title">Tasks</h2>
        <div className="task-filters" role="group" aria-label="Filter tasks">
          <Funnel size={18} />
          <label className="task-filter">
            {TASK_FILTER_LABEL}
            <select
              value={filters.status}
              onChange={(event) => onFiltersChange({ status: event.target.value as TaskFilters['status'] })}
            >
              {TASK_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="task-filter">
            {PRIORITY_FILTER_LABEL}
            <select
              value={filters.priority}
              onChange={(event) => onFiltersChange({ priority: event.target.value as TaskFilters['priority'] })}
            >
              {PRIORITY_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="task-filter">
            <input
              type="checkbox"
              checked={filters.overdueOnly}
              onChange={(event) => onFiltersChange({ overdueOnly: event.target.checked })}
            />
            {OVERDUE_FILTER_LABEL}
          </label>
        </div>
      </div>

      {loading && <TaskSkeletons />}

      {!loading && loadError && (
        <div className="card task-load-error" role="alert">
          <CircleAlert size={32} />
          <p className="task-load-error-title">Your tasks couldn't be loaded</p>
          <p>{loadError}</p>
          <button onClick={onRetry}>
            <RotateCw size={18} />
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && tasks.length === 0 && (
        <div className="card task-list-empty">
          <EmptyTasksIllustration />
          <p>{isFiltered ? NO_TASKS_FOUND : NO_TASKS_YET}</p>
        </div>
      )}

      {!loading && !loadError && tasks.length > 0 && (
        <ul className="task-list">
          {tasks.map((task, index) => (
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
