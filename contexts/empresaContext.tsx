import { router } from 'expo-router'
import { createContext, useContext, useEffect, useState } from 'react'
import { getEmpresas, updateEmpresa, type EmpresaPayload, type EmpresaResponse } from '../services/empresa'
import { getCategorias, type CategoriaResponse } from '../services/lancamentos'
import { carregarDadosOffline, salvarCategoriasOffline, salvarEmpresaOffline } from '../services/offlineCache'
import { useAuth } from './AuthContext'

interface EmpresaContextType {
  empresa: EmpresaResponse | null
  categorias: CategoriaResponse[]
  loading: boolean
  refetchCategorias: () => Promise<void>
  refetchEmpresa: () => Promise<void>
  atualizarEmpresa: (dados: Partial<Omit<EmpresaPayload, 'cnpj'>>) => Promise<void>
}

const EmpresaContext = createContext<EmpresaContextType>({
  empresa: null,
  categorias: [],
  loading: true,
  refetchCategorias: async () => {},
  refetchEmpresa: async () => {},
  atualizarEmpresa: async () => {},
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
      salvarCategoriasOffline(cats).catch(() => {})
    } catch {
    }
  }

  const refetchEmpresa = async () => {
    const empresas = await getEmpresas()
    if (empresas.length === 0) return
    setEmpresa(empresas[0])
    salvarEmpresaOffline(empresas[0]).catch(() => {})
    refetchCategorias()
  }

  const atualizarEmpresa = async (dados: Partial<Omit<EmpresaPayload, 'cnpj'>>) => {
    if (!empresa) return
    const atualizada = await updateEmpresa(empresa.id, dados)
    setEmpresa(atualizada)
    salvarEmpresaOffline(atualizada).catch(() => {})
  }

  useEffect(() => {
    // Ao sair da conta, não deixa a empresa anterior aparecer para o próximo login
    if (!user) {
      setEmpresa(null)
      setCategorias([])
      return
    }

    Promise.all([getEmpresas(), getCategorias()])
      .then(([empresas, cats]) => {
        if (empresas.length === 0) {
          router.replace('/cadastro-empresa')
        } else {
          setEmpresa(empresas[0])
          salvarEmpresaOffline(empresas[0]).catch(() => {})
        }
        setCategorias(cats)
        salvarCategoriasOffline(cats).catch(() => {})
      })
      .catch(async () => {
        const offline = await carregarDadosOffline().catch(() => null)
        setEmpresa(offline?.empresa ?? null)
        if (offline) setCategorias(offline.categorias)
      })
      .finally(() => setLoading(false))
  }, [user])

  return (
    <EmpresaContext.Provider value={{ empresa, categorias, loading, refetchCategorias, refetchEmpresa, atualizarEmpresa }}>
      {children}
    </EmpresaContext.Provider>
  )
}

export const useEmpresa = () => useContext(EmpresaContext)