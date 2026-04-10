import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  id: string
  email: string
  role: 'viewer' | 'analyst' | 'admin'
}

interface AuthContextType {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  role: User['role'] | null
  login: (token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

function decodeJWT(token: string): User | null {
  try {
    const payload = token.split('.')[1]
    const decoded = JSON.parse(atob(payload))
    return {
      id:    decoded.id    ?? decoded.sub ?? '',
      email: decoded.email ?? '',
      role:  decoded.role  ?? 'viewer',
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('token')
  )
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('token')
    return stored ? decodeJWT(stored) : null
  })

  const login = (newToken: string) => {
    const decoded = decodeJWT(newToken)
    if (!decoded) return
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(decoded)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  useEffect(() => {
    if (token && !decodeJWT(token)) {
      logout()
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token && !!user,
        role: user?.role ?? null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}