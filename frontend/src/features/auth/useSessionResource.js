import { useContext, useEffect, useSyncExternalStore } from 'react'
import { SessionDataContext } from './sessionData.js'

export function useSessionData() {
  return useContext(SessionDataContext)
}

export function useSessionResource(key) {
  const resource = useSessionData()[key]
  const snapshot = useSyncExternalStore(resource.subscribe, resource.getSnapshot)

  useEffect(() => {
    let active = true
    const refreshIfStale = () => resource.load()
    // Let React finish the development-only effect replay before starting a read.
    queueMicrotask(() => {
      if (active) refreshIfStale()
    })
    window.addEventListener('focus', refreshIfStale)
    return () => {
      active = false
      window.removeEventListener('focus', refreshIfStale)
    }
  }, [resource])

  return { ...snapshot, update: resource.update, reload: () => resource.load(true) }
}
