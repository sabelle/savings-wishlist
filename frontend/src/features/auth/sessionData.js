import { createContext } from 'react'
import { listDecided, listItems } from '../items/itemsApi.js'
import { authenticatedRequest } from './authenticatedRequest.js'

const FRESH_FOR_MS = 60_000

function createResource(fetchData) {
  let snapshot = { data: null, error: null }
  let lastLoaded = 0
  let pending = null
  const listeners = new Set()

  function publish(data, error = null) {
    if (snapshot.data === data && snapshot.error === error) return
    snapshot = { data, error }
    listeners.forEach((listener) => listener())
  }

  function cancel() {
    pending?.controller.abort()
    pending = null
  }

  function load(force = false) {
    if (pending) return pending.promise
    if (!force && snapshot.data !== null && !snapshot.error && Date.now() - lastLoaded < FRESH_FOR_MS) {
      return Promise.resolve(snapshot.data)
    }

    const controller = new AbortController()
    const { signal } = controller
    const promise = fetchData(signal)
      .then((data) => {
        if (!signal.aborted) {
          lastLoaded = Date.now()
          publish(data)
        }
      })
      .catch((error) => {
        if (!signal.aborted) publish(snapshot.data, error)
      })
      .finally(() => {
        if (pending?.controller === controller) pending = null
      })
    pending = { controller, promise }
    publish(snapshot.data)
    return promise
  }

  function update(value) {
    if (typeof value === 'function' && snapshot.data === null) {
      // The patch cannot be applied without the rest of the list. Restart an active
      // initial read, or let the next subscriber fetch the complete list.
      if (pending) {
        cancel()
        load(true)
      }
      return
    }

    const data = typeof value === 'function' ? value(snapshot.data) : value
    cancel()
    lastLoaded = Date.now()
    publish(data)
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    load,
    update,
    cancel,
  }
}

export const SessionDataContext = createContext(null)

export function createSessionData() {
  return {
    items: createResource(listItems),
    decisions: createResource(listDecided),
    categories: createResource(async (signal) => {
      const { categories } = await authenticatedRequest('/api/categories', { signal })
      return categories
    }),
  }
}
