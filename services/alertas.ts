import { api } from './api'

export interface AlertaResponse {
  id: number
  tipo: string
  mensagem: string
  data_alerta: string
  lido: boolean
  createdAt: string
  updatedAt: string
  empresaId: number
}

export interface AlertasPageResponse {
  data: AlertaResponse[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export async function getAlertas(): Promise<AlertasPageResponse> {
  const { data } = await api.get<AlertasPageResponse>('/alertas')
  return data
}

export async function marcarComoLido(id: number): Promise<void> {
  await api.patch(`/alertas/${id}/lido`)
}