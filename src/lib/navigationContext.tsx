'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { usePathname } from 'next/navigation'

type NavigationContextType = {
  previousPath: string | null
  setPreviousPath: (path: string) => void
  goBack: () => string | null
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined)

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<string[]>([])
  const pathname = usePathname()

  const setPreviousPath = useCallback((path: string) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] !== path) {
        return [...prev, path]
      }
      return prev
    })
  }, [])

  const goBack = useCallback(() => {
    if (history.length > 1) {
      const newHistory = [...history]
      newHistory.pop() // Remove current
      const previous = newHistory[newHistory.length - 1] || '/dashboard'
      setHistory(newHistory)
      return previous
    }
    return '/dashboard'
  }, [history])

  return (
    <NavigationContext.Provider value={{ previousPath: history[history.length - 2] || null, setPreviousPath, goBack }}>
      {children}
    </NavigationContext.Provider>
  )
}

export function useNavigation() {
  const context = useContext(NavigationContext)
  if (!context) throw new Error('useNavigation must be used within NavigationProvider')
  return context
}