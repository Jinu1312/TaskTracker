import { TASKS_LINK } from '../../../lib/useRoute'

export function NoAccess() {
  return (
    <div className="card history-message">
      <h1>You don't have access</h1>
      <p>Your account can't view task history.</p>
      <a className="text-link" href={TASKS_LINK}>
        Back to tasks
      </a>
    </div>
  )
}
