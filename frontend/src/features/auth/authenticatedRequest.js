import { endSession } from './authApi.js'

export async function authenticatedRequest(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Check your connection and try again.', { cause: error })
  }

  if (response.status === 204) return null
  if (response.status === 401) endSession()

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.error || 'Something went wrong. Try again.')
    error.status = response.status
    throw error
  }
  return data
}
