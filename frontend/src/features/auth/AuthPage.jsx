import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useState } from 'react'
import { Link } from 'react-router'

export default function AuthPage({ isSignUp, notice, onSubmit }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return

    setPending(true)
    setError('')

    const fields = new FormData(event.currentTarget)
    try {
      await onSubmit({ email: fields.get('email'), password: fields.get('password') })
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">{isSignUp ? 'Create an account' : 'Sign in'}</h1>
      {notice && (
        <div className="auth-notice">
          <Banner status="info" title={notice} role="status" />
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <TextInput
          label="Email"
          htmlName="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          width="100%"
          size="lg"
          controlClassName="auth-field-control"
          value={email}
          onChange={setEmail}
        />
        <TextInput
          label="Password"
          htmlName="password"
          type="password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          description={isSignUp ? 'Use 8 to 128 characters.' : undefined}
          minLength={isSignUp ? 8 : undefined}
          maxLength={128}
          required
          width="100%"
          size="lg"
          controlClassName="auth-field-control"
          value={password}
          onChange={setPassword}
        />

        {error && <Banner status="error" title={error} role="alert" />}
        <Button
          type="submit"
          label={isSignUp ? 'Sign up' : 'Sign in'}
          variant="primary"
          size="lg"
          width="100%"
          isLoading={pending}
        />
      </form>

      <p className="auth-alternate">
        {isSignUp ? 'Already have an account? ' : 'Need an account? '}
        <Link to={isSignUp ? '/sign-in' : '/sign-up'}>{isSignUp ? 'Sign in' : 'Sign up'}</Link>
      </p>
    </div>
  )
}
