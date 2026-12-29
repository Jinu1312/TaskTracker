import { useAuth0 } from '@auth0/auth0-react'
import { LoginPage } from './pages/LoginPage'
import { TasksPage } from './pages/TasksPage'
import './App.css'

export default function App() {
  const { isLoading, isAuthenticated, user, logout } = useAuth0()

  if (isLoading) return <p>Loading...</p>
  if (!isAuthenticated) return <LoginPage />

  return (
    <>
      <header>
        <span>{user?.email}</span>{' '}
        <button
          onClick={() =>
            logout({ logoutParams: { returnTo: window.location.origin } })
          }
        >
          Log out
        </button>
      </header>
      <TasksPage />
    </>
  )
}