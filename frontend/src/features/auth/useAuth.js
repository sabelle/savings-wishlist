import { useEffect, useState } from 'react'
import { authApi, SESSION_ENDED_EVENT } from './authApi.js'

export function useAuth() {
  const [user, setUser] = useState(undefined)
  const [sessionError, setSessionError] = useState('')
  // True when the server ended the session (expired, or signed out in another tab).
  const [hasSessionEnded, setHasSessionEnded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    authApi.getCurrentUser(controller.signal)
      .then((user) => {
        if (!controller.signal.aborted) setUser(user)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setSessionError(error.message)
      })

    return () => controller.abort()
  }, [])

  // Only listen while signed in, so a late 401 after signing out doesn't show the notice.
  useEffect(() => {
    if (!user) return

    function handleSessionEnded() {
      setUser(null)
      setHasSessionEnded(true)
    }

    window.addEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
    return () => window.removeEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
  }, [user])

  async function signIn(credentials) {
    setUser(await authApi.signIn(credentials))
    setHasSessionEnded(false)
  }

  async function signUp(credentials) {
    setUser(await authApi.signUp(credentials))
    setHasSessionEnded(false)
  }

  async function signOut() {
    await authApi.signOut()
    setUser(null)
  }

  return { user, sessionError, hasSessionEnded, signIn, signUp, signOut }
}
