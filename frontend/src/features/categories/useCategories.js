import { useEffect, useState } from 'react'
import { authenticatedRequest } from '../auth/authenticatedRequest.js'

const PATH = '/api/categories'

export function useCategories() {
  const [categories, setCategories] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    authenticatedRequest(PATH, { signal: controller.signal })
      .then(({ categories }) => {
        if (!controller.signal.aborted) setCategories(categories)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message)
      })
    return () => controller.abort()
  }, [attempt])

  function reload() {
    setCategories(null)
    setError('')
    setAttempt((current) => current + 1)
  }

  async function addCategory(name) {
    const { category } = await authenticatedRequest(PATH, { method: 'POST', body: { name } })
    setCategories((current) => [...(current ?? []), category].sort((a, b) => a.name.localeCompare(b.name)))
    return category
  }

  async function removeCategory(id) {
    await authenticatedRequest(`${PATH}/${id}`, { method: 'DELETE' })
    setCategories((current) => current.filter((category) => category.id !== id))
  }

  return { categories, error, reload, addCategory, removeCategory }
}
