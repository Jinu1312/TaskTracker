import type { ReactNode } from 'react'
import type { TaskStats } from '../types'
import { NO_FILTERS, type TaskFilters } from '../utility/constants/task-filter.constants'
import '../stats.css'

interface Card {
  count: keyof TaskStats
  label: string
  /** Replaces every filter, so the list shows exactly the tasks the card counts. */
  filters: TaskFilters
  icon: ReactNode
}

const CARDS: Card[] = [
  {
    count: 'todo',
    label: 'To do',
    filters: { ...NO_FILTERS, status: 'todo' },
    icon: <circle cx="12" cy="12" r="9" />,
  },
  {
    count: 'inProgress',
    label: 'In progress',
    filters: { ...NO_FILTERS, status: 'in-progress' },
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
  {
    count: 'done',
    label: 'Done',
    filters: { ...NO_FILTERS, status: 'done' },
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12 2.5 2.5 4.5-5" />
      </>
    ),
  },
  {
    count: 'overdue',
    label: 'Overdue',
    filters: { ...NO_FILTERS, overdueOnly: true },
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5M12 16h.01" />
      </>
    ),
  },
]

const sameFilters = (a: TaskFilters, b: TaskFilters) =>
  a.status === b.status && a.priority === b.priority && a.overdueOnly === b.overdueOnly

function ProgressSummary({ stats }: { stats: TaskStats }) {
  // Overdue is left out: those tasks are already counted in todo or inProgress.
  const total = stats.todo + stats.inProgress + stats.done
  if (total === 0) return <p className="stats-progress">No tasks yet</p>

  return (
    <div className="stats-progress">
      <label htmlFor="stats-progress-bar">
        {stats.done} of {total} {total === 1 ? 'task' : 'tasks'} done
      </label>
      <progress id="stats-progress-bar" value={stats.done} max={total} />
    </div>
  )
}

interface Props {
  stats: TaskStats | null
  loading: boolean
  error: string
  onRetry: () => void
  filters: TaskFilters
  onFiltersChange: (filters: TaskFilters) => void
}

export function StatsCards({ stats, loading, error, onRetry, filters, onFiltersChange }: Props) {
  return (
    <section className="stats" aria-label="Task counts">
      {loading && (
        <div className="stats-cards" role="status">
          <span className="visually-hidden">Loading task counts</span>
          {CARDS.map((card) => (
            <span key={card.count} className="skeleton stats-card-skeleton" />
          ))}
        </div>
      )}

      {error && (
        <div className="card stats-error" role="alert">
          <div>
            <p className="stats-error-title">Your task counts couldn't be loaded</p>
            <p>{error}</p>
          </div>
          <button className="button-secondary" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {stats && (
        <div className="stats-cards">
          {CARDS.map((card) => {
            const isActive = sameFilters(filters, card.filters)
            return (
              <button
                key={card.count}
                className={`stats-card stats-card-${card.count}`}
                aria-pressed={isActive}
                onClick={() => onFiltersChange(isActive ? NO_FILTERS : card.filters)}
              >
                <span className="stats-card-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {card.icon}
                  </svg>
                </span>
                <span className="stats-card-text">
                  <span className="stats-card-count">{stats[card.count]}</span>{' '}
                  <span>{card.label}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
      {stats && <ProgressSummary stats={stats} />}
    </section>
  )
}
