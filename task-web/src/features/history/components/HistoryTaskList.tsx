import { taskHistoryLink } from '../../../lib/useRoute'
import { StatusBadge } from '../../tasks/components/StatusBadge'
import { useTasks } from '../../tasks/hooks/useTasks'

/** The API has no history across tasks, so the History area starts by choosing one. */
export function HistoryTaskList() {
  const { tasks, loading, loadError, retryLoad } = useTasks()

  return (
    <>
      <div className="history-heading">
        <h1>History</h1>
        <p>Choose a task to see what changed and when.</p>
      </div>

      {loading && (
        <div className="card history-skeleton" role="status">
          <span className="visually-hidden">Loading tasks</span>
          {[62, 44, 54].map((width) => (
            <span key={width} className="skeleton" style={{ width: `${width}%` }} />
          ))}
        </div>
      )}

      {!loading && loadError && (
        <div className="card history-message" role="alert">
          <h2>Your tasks couldn't be loaded</h2>
          <p>{loadError}</p>
          <button onClick={retryLoad}>Try again</button>
        </div>
      )}

      {!loading && !loadError && tasks.length === 0 && (
        <div className="card history-message">
          <h2>No history yet</h2>
          <p>Tasks you add will appear here.</p>
        </div>
      )}

      {!loading && !loadError && tasks.length > 0 && (
        <ul className="history-tasks">
          {tasks.map((task) => (
            <li key={task.id}>
              <a className="card history-task-link" href={taskHistoryLink(task.id)}>
                <span>{task.description}</span>
                <StatusBadge status={task.status} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
