import { api } from './api'

export interface CategoriaResponse {
  id: number
  nome: string
  tipo: 'RECEITA' | 'DESPESA'
  origem: 'PJ' | 'PF' | 'AMBOS'
}

export interface LancamentoPayload {
  tipo: 'RECEITA' | 'DESPESA'
  origem: 'PJ' | 'PF'
  valor: number
  descricao: string
  data: string
  empresaId: number
  categoriaId: number
}

export interface LancamentoResponse {
  id: number
  tipo: 'RECEITA' | 'DESPESA'
  origem: 'PJ' | 'PF'
  valor: string
  descricao: string
  data: string
  empresaId: number
  categoriaId: number
  createdAt: string
  updatedAt: string
  categoria: CategoriaResponse
}

export interface LancamentosPageResponse {
  data: LancamentoResponse[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export async function getLancamentos(empresaId: number): Promise<LancamentosPageResponse> {
  const { data } = await api.get<LancamentosPageResponse>(`/transacoes?empresaId=${empresaId}`)
  return data
}

export async function createLancamento(payload: LancamentoPayload): Promise<LancamentoResponse> {
  const { data } = await api.post<LancamentoResponse>('/transacoes', payload)
  return data
}

export async function getCategorias(): Promise<CategoriaResponse[]> {
  const { data } = await api.get<CategoriaResponse[]>('/categorias')
  return data
}