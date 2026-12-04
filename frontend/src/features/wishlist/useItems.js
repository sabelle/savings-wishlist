import { useCallback, useEffect, useState } from 'react'
import { itemsApi } from './itemsApi.js'

export function useItems() {
  const [items, setItems] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    itemsApi.list(controller.signal)
      .then((items) => setItems(items))
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message)
      })
    return () => controller.abort()
  }, [attempt])

  const replace = useCallback((updated) => {
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    return updated
  }, [])

  const retry = useCallback(() => {
    setLoadError('')
    setAttempt((n) => n + 1)
  }, [])

  const add = useCallback(async (fields) => {
    const item = await itemsApi.add(fields)
    setItems((current) => [...current, item])
    return item
  }, [])

  const decide = useCallback(
    async (id, decision, days) => replace(await itemsApi.decide(id, decision, days)),
    [replace],
  )

  const moveBack = useCallback(async (id) => replace(await itemsApi.moveBack(id)), [replace])

  return { items, loadError, retry, add, decide, moveBack }
}

// Current time, refreshed every minute so "days left" and readiness stay accurate while the page is open.
export function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [])
  return now
}
