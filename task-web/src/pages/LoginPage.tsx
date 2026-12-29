import { useAuth0 } from '@auth0/auth0-react'
import { LogIn } from 'lucide-react'
import { LogoIcon } from '../assets/icons'
import { LoginIllustration } from '../assets/LoginIllustration'
import './LoginPage.css'

export function LoginPage() {
  const { loginWithRedirect, error } = useAuth0()

  return (
    <main className="login">
      <section className="login-hero">
        <p className="login-brand">
          <LogoIcon />
          Task Tracker
        </p>
        <div className="login-intro">
          <h1>Know what needs doing next</h1>
          <p>Add your tasks, track their progress and tick them off, all in one place.</p>
        </div>
        <LoginIllustration />
      </section>

      <section className="login-panel">
        <div className="card login-card">
          <h2>Welcome</h2>
          <p>Log in to see your tasks.</p>
          {error && (
            <p className="alert" role="alert">
              {error.message}
            </p>
          )}
          <button onClick={() => loginWithRedirect()}>
            <LogIn size={20} />
            Log in
          </button>
        </div>
      </section>
    </main>
  )
}
