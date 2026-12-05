import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import RotateCw from 'lucide-react/icons/rotate-cw'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import Navbar from './components/Navbar.jsx'
import Wordmark from './components/Wordmark.jsx'
import AccountPage from './features/account/AccountPage.jsx'
import AuthPage from './features/auth/AuthPage.jsx'
import CategoriesPage from './features/categories/CategoriesPage.jsx'
import SessionDataProvider from './features/auth/SessionDataProvider.jsx'
import HistoryPage from './features/history/HistoryPage.jsx'
import { useAuth } from './features/auth/useAuth.js'
import HomePage from './features/home/HomePage.jsx'

const SummaryPage = lazy(() => import('./features/summary/SummaryPage.jsx'))

function App() {
  const { user, sessionError, hasSessionEnded, signIn, signUp, signOut } = useAuth()

  if (user) {
    return (
      <SessionDataProvider key={user.id}>
        <Navbar onSignOut={signOut} />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/summary"
              element={(
                <Suspense fallback={<Spinner label="Loading your summary…" size="sm" />}>
                  <SummaryPage />
                </Suspense>
              )}
            />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/account" element={<AccountPage user={user} />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </SessionDataProvider>
    )
  }

  let page
  if (sessionError) {
    page = (
      <div className="error-retry">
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
  } else {
    page = (
      <Routes>
        <Route
          path="/sign-in"
          element={(
            <AuthPage
              key="sign-in"
              notice={hasSessionEnded ? 'Your session ended. Sign in again.' : ''}
              onSubmit={signIn}
            />
          )}
        />
        <Route path="/sign-up" element={<AuthPage key="sign-up" isSignUp onSubmit={signUp} />} />
        <Route path="*" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    )
  }

  return (
    <main className="auth-content">
      <div className="auth-letterhead"><Wordmark /></div>
      {page}
    </main>
  )
}

export default App
