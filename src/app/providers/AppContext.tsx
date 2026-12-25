import { createContext, useContext } from 'react'

interface AppContextValue {
  openPalette: () => void
}

export const AppContext = createContext<AppContextValue>({ openPalette: () => {} })

export function useAppContext() {
  return useContext(AppContext)
}
