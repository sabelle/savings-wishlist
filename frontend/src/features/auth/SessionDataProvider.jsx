import { useEffect, useState } from 'react'
import { createSessionData, SessionDataContext } from './sessionData.js'

export default function SessionDataProvider({ children }) {
  const [data] = useState(createSessionData)

  useEffect(() => () => {
    Object.values(data).forEach((resource) => resource.cancel())
  }, [data])

  return <SessionDataContext.Provider value={data}>{children}</SessionDataContext.Provider>
}
