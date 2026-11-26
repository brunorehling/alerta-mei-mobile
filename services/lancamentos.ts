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

const LIMITE_POR_PAGINA = 100 // máximo aceito pela API

/** A API pagina. Busca todas as páginas, pois a tela filtra e soma no aparelho. */
export async function getLancamentos(empresaId: number): Promise<LancamentosPageResponse> {
  const buscarPagina = async (page: number) => {
    const { data } = await api.get<LancamentosPageResponse>(
      `/transacoes?empresaId=${empresaId}&limit=${LIMITE_POR_PAGINA}&page=${page}`
    )
    return data
  }

  const primeira = await buscarPagina(1)
  const todos = [...primeira.data]
  for (let page = 2; page <= primeira.totalPages; page++) {
    todos.push(...(await buscarPagina(page)).data)
  }
  return { ...primeira, data: todos }
}

/**
 * Procura no servidor um lançamento igual (mesmo instante, valor, tipo, descrição e categoria).
 * Usado antes de reenviar um pendente: se a rede caiu depois de o servidor gravar, o reenvio duplicaria.
 * O `data` do pendente é o instante da criação com milissegundos, então a chance de coincidir por acaso é nula.
 */
export async function lancamentoJaGravado(payload: LancamentoPayload): Promise<boolean> {
  const instante = new Date(payload.data).getTime()
  if (Number.isNaN(instante)) return false
  // ±1 ms: evita valores redondos que o filtro de datas da API trata como "dia sem hora"
  const params = new URLSearchParams({
    empresaId: String(payload.empresaId),
    dataInicio: new Date(instante - 1).toISOString(),
    dataFim: new Date(instante + 1).toISOString(),
    limit: String(LIMITE_POR_PAGINA),
  })
  const { data } = await api.get<LancamentosPageResponse>(`/transacoes?${params.toString()}`)
  return data.data.some(l =>
    new Date(l.data).getTime() === instante &&
    l.tipo === payload.tipo &&
    l.categoriaId === payload.categoriaId &&
    l.descricao === payload.descricao &&
    Math.abs(Number(l.valor) - payload.valor) < 0.005
  )
}

export async function createLancamento(payload: LancamentoPayload): Promise<LancamentoResponse> {
  const { data } = await api.post<LancamentoResponse>('/transacoes', payload)
  return data
}

export async function getCategorias(): Promise<CategoriaResponse[]> {
  const { data } = await api.get<CategoriaResponse[]>('/categorias')
  return data
}