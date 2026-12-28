import { useAuth0 } from '@auth0/auth0-react'

export function LoginPage() {
  const { loginWithRedirect, error } = useAuth0()

  return (
    <main>
      <h1>Task Tracker</h1>
      {error && <p>{error.message}</p>}
      <button onClick={() => loginWithRedirect()}>Log in</button>
    </main>
  )
}
