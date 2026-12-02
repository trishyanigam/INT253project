import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('beyond_access')
    if (!token) { setLoading(false); return }
    api.get('/auth/me/')
      .then(r => setUser(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password) => {
    const r = await api.post('/auth/login/', { username, password })
    localStorage.setItem('beyond_access', r.data.access)
    localStorage.setItem('beyond_refresh', r.data.refresh)
    setUser(r.data.user)
    return r.data.user
  }

  const register = async (payload) => {
    await api.post('/auth/register/', payload)
    return login(payload.username, payload.password)
  }

  const logout = () => {
    localStorage.removeItem('beyond_access')
    localStorage.removeItem('beyond_refresh')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
