import { isAxiosError } from 'axios'
import { createContext, useContext, useEffect, useState } from 'react'
import { esquecerSessao, getMe, getUsuarioSalvo, isAuthenticated } from '../services/auth'

interface User {
  id: string
  nome: string
  email: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  refetchUser: () => Promise<User | null>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refetchUser: async () => null,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const buscarNoServidor = async (): Promise<User | null> => {
    let encontrado: User | null
    try {
      encontrado = await getMe()
    } catch (erro) {
      // Token inválido/expirado: desloga. Erro de rede/servidor dormindo: mantém o usuário salvo.
      const status = isAxiosError(erro) ? erro.response?.status : undefined
      if (status === 401) {
        await esquecerSessao()
        encontrado = null
      } else {
        encontrado = await getUsuarioSalvo()
      }
    }
    setUser(encontrado)
    return encontrado
  }

  useEffect(() => {
    const iniciar = async () => {
      if (!(await isAuthenticated())) {
        setLoading(false)
        return
      }

      const salvo = await getUsuarioSalvo()
      if (salvo) {
        // Abre o app na hora com o usuário salvo e confirma com o servidor em segundo plano
        setUser(salvo)
        setLoading(false)
        buscarNoServidor()
        return
      }

      await buscarNoServidor()
      setLoading(false)
    }
    iniciar()
  }, [])

  // Não liga o `loading` aqui: isso desmontaria toda a navegação enquanto espera o servidor
  const refetchUser = async (): Promise<User | null> => {
    if (!(await isAuthenticated())) {
      setUser(null)
      return null
    }
    return buscarNoServidor()
  }

  return (
    <AuthContext.Provider value={{ user, loading, refetchUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
