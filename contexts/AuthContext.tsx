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
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

useEffect(() => {
  async function carregarUsuario() {
    const autenticado = await isAuthenticated()
    console.log('autenticado?', autenticado)
    if (!autenticado) {
      setLoading(false)
      return
    }

    try {
      const data = await getMe()
      console.log('usuario recebido:', data)
      setUser(data)
    } catch (err: any) {
      console.log('erro ao buscar usuario:', err.response?.status, err.message)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  carregarUsuario()
}, [])
  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)