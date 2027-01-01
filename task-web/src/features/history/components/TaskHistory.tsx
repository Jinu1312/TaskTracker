import { useAuth0 } from '@auth0/auth0-react'
import { HISTORY_LINK } from '../../../lib/useRoute'
import { useTaskHistory } from '../hooks/useTaskHistory'
import {
  ALL_TASKS_HISTORY,
  HISTORY_COVERAGE,
  HISTORY_LIMIT,
  HISTORY_LIMIT_REACHED,
  HISTORY_LOADING,
  HISTORY_NOT_LOADED_TITLE,
  HISTORY_TITLE,
  NO_HISTORY_YET,
  TASK_MISSING,
  TASK_MISSING_TITLE,
  TRY_AGAIN,
} from '../utility/constants/history.constants'
import { HistoryTimeline } from './HistoryTimeline'

export function TaskHistory({ taskId }: { taskId: string }) {
  const { user } = useAuth0()
  const { state, retry } = useTaskHistory(taskId)

  return (
    <>
      <div className="history-heading">
        <a className="text-link" href={HISTORY_LINK}>
          {ALL_TASKS_HISTORY}
        </a>
        <h1>{HISTORY_TITLE}</h1>
        {state.status === 'ready' && <p className="history-task">{state.history.task.description}</p>}
      </div>

      {state.status === 'loading' && (
        <div className="card history-skeleton" role="status">
          <span className="visually-hidden">{HISTORY_LOADING}</span>
          {[44, 62, 38].map((width) => (
            <span key={width} className="skeleton" style={{ width: `${width}%` }} />
          ))}
        </div>
      )}

      {state.status === 'failed' && (
        <div className="card history-message" role="alert">
          <h2>{HISTORY_NOT_LOADED_TITLE}</h2>
          <p>{state.message}</p>
          <button onClick={retry}>{TRY_AGAIN}</button>
        </div>
      )}

      {state.status === 'missing' && (
        <div className="card history-message" role="alert">
          <h2>{TASK_MISSING_TITLE}</h2>
          <p>{TASK_MISSING}</p>
          <a className="text-link" href={HISTORY_LINK}>
            {ALL_TASKS_HISTORY}
          </a>
        </div>
      )}

      {state.status === 'ready' && (
        <>
          {state.history.activities.length === 0 ? (
            <div className="card history-message">
              <h2>{NO_HISTORY_YET}</h2>
            </div>
          ) : (
            <div className="card history-card">
              <HistoryTimeline activities={state.history.activities} currentUserId={user?.sub} />
            </div>
          )}
          <p className="history-note">
            {state.history.activities.length >= HISTORY_LIMIT && `${HISTORY_LIMIT_REACHED} `}
            {HISTORY_COVERAGE}
          </p>
        </>
      )}
    </>
  )
}
