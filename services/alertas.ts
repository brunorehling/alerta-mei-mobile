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

const LIMITE_POR_PAGINA = 100 // máximo aceito pela API

/** A API pagina lidos e não lidos juntos: só buscando tudo os não lidos antigos aparecem. */
export async function getAlertas(): Promise<AlertaResponse[]> {
  const buscarPagina = async (page: number) => {
    const { data } = await api.get<AlertasPageResponse>(`/alertas?limit=${LIMITE_POR_PAGINA}&page=${page}`)
    return data
  }

  const primeira = await buscarPagina(1)
  // Cada leitura pode criar alertas e empurrar a página seguinte: o id evita repetir
  const todos = new Map(primeira.data.map(a => [a.id, a]))
  for (let page = 2; page <= primeira.totalPages; page++) {
    for (const a of (await buscarPagina(page)).data) todos.set(a.id, a)
  }
  return [...todos.values()]
}

export async function marcarComoLido(id: number): Promise<void> {
  await api.patch(`/alertas/${id}/lido`)
}
