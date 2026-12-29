import { useAuth0 } from '@auth0/auth0-react'
import { LogoIcon } from './assets/icons'
import { ToastProvider } from './components/ToastProvider'
import { UserMenu } from './features/profile/components/UserMenu'
import { LoginPage } from './pages/LoginPage'
import { TasksPage } from './pages/TasksPage'
import './App.css'

export default function App() {
  const { isLoading, isAuthenticated } = useAuth0()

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
          <UserMenu />
        </div>
      </header>
      <TasksPage />
    </ToastProvider>
  )
}
