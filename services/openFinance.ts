import { api } from './api'

// Open Finance pela Pluggy (sandbox) — rotas /open-finance/*.
// As transações sincronizadas viram lançamentos direto no backend.

export type PluggyStatus = 'UPDATED' | 'UPDATING' | 'LOGIN_ERROR' | 'OUTDATED' | 'WAITING_USER_INPUT'

export interface ConexaoPluggy {
  id: number
  empresaId: number
  itemId: string
  instituicao: string
  status: 'CONECTADA' | 'ERRO'
  pluggyStatus: PluggyStatus | null
  pluggyExecutionStatus: string | null
  erro: string | null
  precisaReconectar: boolean
  ultimaSincronizacao: string | null
  createdAt: string
  updatedAt: string
}

export interface ResultadoSincronizacaoPluggy {
  conexao: ConexaoPluggy
  importadas: number
  ignoradas: number
}

/** Token de uso único para abrir o widget da Pluggy. Com `itemId`, abre para reconectar aquele banco. */
export async function getConnectToken(empresaId: number, itemId?: string): Promise<string> {
  const { data } = await api.post<{ data: { accessToken: string } }>('/open-finance/connect-token', {
    empresaId,
    ...(itemId && { itemId }),
  })
  return data.data.accessToken
}

export async function getConexoes(empresaId: number): Promise<ConexaoPluggy[]> {
  const { data } = await api.get<{ data: ConexaoPluggy[] }>(`/open-finance/conexoes?empresaId=${empresaId}`)
  return data.data
}

// A primeira sincronização importa as transações e pode demorar mais que o timeout padrão
const TIMEOUT_SINCRONIZACAO = 60000

export async function criarConexao(empresaId: number, itemId: string): Promise<ResultadoSincronizacaoPluggy> {
  const { data } = await api.post<{ data: ResultadoSincronizacaoPluggy }>(
    '/open-finance/conexoes',
    { empresaId, itemId },
    { timeout: TIMEOUT_SINCRONIZACAO },
  )
  return data.data
}

export async function sincronizarConexao(id: number): Promise<ResultadoSincronizacaoPluggy> {
  const { data } = await api.post<{ data: ResultadoSincronizacaoPluggy }>(
    `/open-finance/conexoes/${id}/sincronizar`,
    undefined,
    { timeout: TIMEOUT_SINCRONIZACAO },
  )
  return data.data
}

export async function removerConexao(id: number): Promise<void> {
  await api.delete(`/open-finance/conexoes/${id}`)
}
