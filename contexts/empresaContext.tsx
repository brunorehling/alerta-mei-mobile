import { router } from 'expo-router'
import { createContext, useContext, useEffect, useState } from 'react'
import { getEmpresas, type EmpresaResponse } from '../services/empresa'
import { getCategorias, type CategoriaResponse } from '../services/lancamentos'
import { useAuth } from './AuthContext'

interface EmpresaContextType {
  empresa: EmpresaResponse | null
  categorias: CategoriaResponse[]
  loading: boolean
  refetchCategorias: () => Promise<void>
}

const EmpresaContext = createContext<EmpresaContextType>({
  empresa: null,
  categorias: [],
  loading: true,
  refetchCategorias: async () => {},
})

export function EmpresaProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [empresa, setEmpresa] = useState<EmpresaResponse | null>(null)
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([])
  const [loading, setLoading] = useState(true)

  const refetchCategorias = async () => {
    try {
      const cats = await getCategorias()
      setCategorias(cats)
    } catch {
    }
  }

  useEffect(() => {
    if (!user) return

    Promise.all([getEmpresas(), getCategorias()])
      .then(([empresas, cats]) => {
        if (empresas.length === 0) {
          router.replace('/cadastro-empresa')
        } else {
          setEmpresa(empresas[0])
        }
        setCategorias(cats)
      })
      .catch(() => setEmpresa(null))
      .finally(() => setLoading(false))
  }, [user])

  return (
    <EmpresaContext.Provider value={{ empresa, categorias, loading, refetchCategorias }}>
      {children}
    </EmpresaContext.Provider>
  )
}

export const useEmpresa = () => useContext(EmpresaContext)