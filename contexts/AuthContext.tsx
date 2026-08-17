import { createContext, useContext, useEffect, useState } from 'react'
import { getMe, isAuthenticated } from '../services/auth'

interface User {
  id: string
  nome: string
  email: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  refetchUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refetchUser: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const carregarUsuario = async () => {
    const autenticado = await isAuthenticated()
    if (!autenticado) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const data = await getMe()
      setUser(data)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregarUsuario()
  }, [])

  const refetchUser = async () => {
    setLoading(true)
    await carregarUsuario()
  }

  return (
    <AuthContext.Provider value={{ user, loading, refetchUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)