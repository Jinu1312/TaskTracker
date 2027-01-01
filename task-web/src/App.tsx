import { useAuth0 } from '@auth0/auth0-react'
import { useEffect, useRef } from 'react'
import { LogoIcon } from './assets/icons'
import { ToastProvider } from './components/ToastProvider'
import { UserMenu } from './features/profile/components/UserMenu'
import { canViewHistory } from './features/history/utility/history-access'
import { HISTORY_LINK, TASKS_LINK, useRoute } from './lib/useRoute'
import { HistoryPage } from './pages/HistoryPage'
import { LoginPage } from './pages/LoginPage'
import { TasksPage } from './pages/TasksPage'
import './App.css'

export default function App() {
  const { isLoading, isAuthenticated, user } = useAuth0()
  const route = useRoute()
  const content = useRef<HTMLDivElement>(null)
  const address = route.page === 'task-history' ? `${route.page}/${route.taskId}` : route.page
  const shownAddress = useRef(address)

  useEffect(() => {
    if (shownAddress.current === address) return
    shownAddress.current = address
    // The link that was pressed may be gone, so keyboard and screen reader users start at the new page.
    window.scrollTo(0, 0)
    content.current?.focus({ preventScroll: true })
  }, [address])

  if (isLoading) {
    return (
      <p className="app-loading" role="status">
        <LogoIcon />
        Loading...
      </p>
    )
  }
  if (!isAuthenticated) return <LoginPage />

  return (
    <ToastProvider>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="topbar-brand">
            <LogoIcon />
            Task Tracker
          </span>
          <nav className="topbar-nav" aria-label="Main">
            <a href={TASKS_LINK} aria-current={route.page === 'tasks' ? 'page' : undefined}>
              Tasks
            </a>
            {canViewHistory(user) && (
              <a href={HISTORY_LINK} aria-current={route.page === 'tasks' ? undefined : 'page'}>
                History
              </a>
            )}
          </nav>
          <UserMenu />
        </div>
      </header>
      <div ref={content} className="page-content" tabIndex={-1}>
        {route.page === 'tasks' ? (
          <TasksPage />
        ) : (
          <HistoryPage taskId={route.page === 'task-history' ? route.taskId : undefined} />
        )}
      </div>
    </ToastProvider>
  )
}
