import { useAuth0 } from '@auth0/auth0-react'
import { HistoryTaskList } from '../features/history/components/HistoryTaskList'
import { NoAccess } from '../features/history/components/NoAccess'
import { TaskHistory } from '../features/history/components/TaskHistory'
import { canViewHistory } from '../features/history/utility/history-access'
import '../features/history/history.css'
// For the status badges in the list of tasks.
import '../features/tasks/tasks.css'

interface Props {
  /** Leave out to choose from all tasks. */
  taskId?: string
}

export function HistoryPage({ taskId }: Props) {
  const { user } = useAuth0()

  function content() {
    if (!canViewHistory(user)) return <NoAccess />
    return taskId ? <TaskHistory key={taskId} taskId={taskId} /> : <HistoryTaskList />
  }

  return <main className="history-page">{content()}</main>
}
