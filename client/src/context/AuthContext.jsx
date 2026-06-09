import { createContext, useState, useCallback } from 'react'
import { api } from '../lib/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('flowpos_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = useCallback(async (passcode) => {
    const { user } = await api.post('/api/auth/login', { passcode })
    setUser(user)
    localStorage.setItem('flowpos_user', JSON.stringify(user))
    return user
  }, [])

  const logout = useCallback(async () => {
    if (user) {
      await api.post('/api/auth/logout', { userName: user.name, userRole: user.role })
    }
    setUser(null)
    localStorage.removeItem('flowpos_user')
  }, [user])

  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}
