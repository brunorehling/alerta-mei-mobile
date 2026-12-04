import { api } from './api'

export interface EmpresaResponse {
  id: number
  nome: string
  cnpj: string | null
  tipo: string
  atividade: string
  tipoTributacao: 'COMERCIO' | 'INDUSTRIA' | 'SERVICO' | 'COMERCIO_SERVICO'
  limite_faturamento_anual: string
  createdAt: string
  updatedAt: string
  usuarioId: number
}

export interface EmpresaPayload {
  nome: string
  cnpj: string | null
  tipo: string
  atividade: string
  tipoTributacao: 'COMERCIO' | 'INDUSTRIA' | 'SERVICO' | 'COMERCIO_SERVICO'
}

export async function createEmpresa(payload: EmpresaPayload): Promise<EmpresaResponse> {
  const { data } = await api.post<EmpresaResponse>('/empresas', payload)
  return data
}

export async function getEmpresas(): Promise<EmpresaResponse[]> {
  const { data } = await api.get<EmpresaResponse[]>('/empresas')
  return data
}
export async function updateEmpresa(
  id: number,
  payload: Partial<Omit<EmpresaPayload, 'cnpj'>>,
): Promise<EmpresaResponse> {
  const { data } = await api.put<EmpresaResponse>(`/empresas/${id}`, payload)
  return data
}
