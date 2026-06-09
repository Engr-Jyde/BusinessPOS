import { createContext } from 'react'

export const ThemeContext = createContext(null)

// Theme is managed through SettingsContext
// This context is kept for potential future use
export function ThemeProvider({ children }) {
  return (
    <ThemeContext.Provider value={{}}>
      {children}
    </ThemeContext.Provider>
  )
}
