import { api } from './api'

export interface CategoriaPayload {
  nome: string
  tipo: 'RECEITA' | 'DESPESA'
  origem?: 'PJ' | 'PF' | 'AMBOS'
}

export interface CategoriaResponse {
  id: number
  nome: string
  tipo: 'RECEITA' | 'DESPESA'
  origem: 'PJ' | 'PF' | 'AMBOS'
  usuarioId: number
  createdAt: string
  updatedAt: string
}

export async function getCategorias(tipo?: string, origem?: string): Promise<CategoriaResponse[]> {
  const params = new URLSearchParams()
  if (tipo) params.append('tipo', tipo)
  if (origem) params.append('origem', origem)

  const { data } = await api.get<CategoriaResponse[]>(`/categorias?${params.toString()}`)
  return data
}

export async function createCategoria(payload: CategoriaPayload): Promise<CategoriaResponse> {
  const { data } = await api.post<CategoriaResponse>('/categorias', payload)
  return data
}

export async function updateCategoria(id: number, payload: Partial<CategoriaPayload>): Promise<CategoriaResponse> {
  const { data } = await api.put<CategoriaResponse>(`/categorias/${id}`, payload)
  return data
}

export async function deleteCategoria(id: number): Promise<void> {
  await api.delete(`/categorias/${id}`)
}