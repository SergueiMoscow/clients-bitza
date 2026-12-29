import { createContext, useContext, useState, type ReactNode } from 'react'
import { apiClient, tokenStorage } from '../api/client'
import type { ClientContact } from '../types/client'

type AuthContextValue = {
  isAuthenticated: boolean
  contact: ClientContact | null
  login: (phone: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!tokenStorage.getAccess())
  const [contact, setContact] = useState<ClientContact | null>(null)

  const login = async (phone: string, password: string) => {
    const { data } = await apiClient.post('/api/clients/login/', { phone, password })
    tokenStorage.setAccess(data.access)
    setContact(data.contact)
    setIsAuthenticated(true)
  }

  const logout = () => {
    tokenStorage.clear()
    setContact(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, contact, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
