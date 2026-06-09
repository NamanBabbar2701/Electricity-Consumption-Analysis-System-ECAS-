import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import axiosInstance from '../api/axiosInstance.js'

const AuthContext = createContext(null)

const STORAGE_USER = 'user'
const STORAGE_TOKEN = 'token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_USER)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN))
  const [bootstrapping, setBootstrapping] = useState(true)

  useEffect(() => {
    setBootstrapping(false)
  }, [])

  const isAuthenticated = Boolean(token && user)

  const login = useCallback(async (email, password) => {
    const { data } = await axiosInstance.post('/auth/login', { email, password })
    localStorage.setItem(STORAGE_TOKEN, data.token)
    const u = {
      userId: data.userId,
      username: data.username,
      email: data.email,
      role: data.role,
      consumerId: data.consumerId,
    }
    localStorage.setItem(STORAGE_USER, JSON.stringify(u))
    setToken(data.token)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async (payload) => {
    const { data } = await axiosInstance.post('/auth/register', payload)
    localStorage.setItem(STORAGE_TOKEN, data.token)
    const u = {
      userId: data.userId,
      username: data.username,
      email: data.email,
      role: data.role,
      consumerId: data.consumerId,
    }
    localStorage.setItem(STORAGE_USER, JSON.stringify(u))
    setToken(data.token)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN)
    localStorage.removeItem(STORAGE_USER)
    setToken(null)
    setUser(null)
  }, [])

  const getUser = useCallback(() => user, [user])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      bootstrapping,
      login,
      register,
      logout,
      getUser,
    }),
    [user, token, isAuthenticated, bootstrapping, login, register, logout, getUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
