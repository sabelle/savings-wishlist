import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { useEffect } from 'react'
import RotateCw from 'lucide-react/icons/rotate-cw'
import Navbar from './components/Navbar.jsx'
import Wordmark from './components/Wordmark.jsx'
import AccountPage from './features/account/AccountPage.jsx'
import AuthPage from './features/auth/AuthPage.jsx'
import { useAuth } from './features/auth/useAuth.js'
import HomePage from './features/home/HomePage.jsx'

function App() {
  const { user, sessionError, signIn, signUp, signOut } = useAuth()
  const pathname = window.location.pathname
  const isSignUp = pathname === '/sign-up'
  const isAccount = pathname === '/account'

  useEffect(() => {
    if (user === undefined) return

    const authPath = isSignUp ? '/sign-up' : '/sign-in'
    const signedInPath = isAccount ? '/account' : '/'
    const path = user ? signedInPath : authPath
    if (pathname !== path) window.history.replaceState(null, '', path)
  }, [user, pathname, isSignUp, isAccount])

  let page
  if (sessionError) {
    page = (
      <div className="session-error">
        <Banner status="error" title={sessionError} role="alert" />
        <Button
          label="Retry"
          variant="primary"
          icon={<RotateCw size={16} aria-hidden="true" />}
          onClick={() => window.location.reload()}
        />
      </div>
    )
  } else if (user === undefined) {
    page = (
      <Spinner label="Checking your session…" size="sm" />
    )
  } else if (user) {
    page = isAccount ? <AccountPage user={user} /> : <HomePage />
  } else {
    page = <AuthPage isSignUp={isSignUp} onSubmit={isSignUp ? signUp : signIn} />
  }

  return (
    <>
      {user && <Navbar isAccount={isAccount} onSignOut={signOut} />}
      <main className={user ? 'app-content' : 'auth-content'}>
        {!user && <div className="auth-letterhead"><Wordmark /></div>}
        {page}
      </main>
    </>
  )
}

export default App
