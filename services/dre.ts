import { api } from "./api"

export interface CategoriaDRE {
  categoriaId: number
  categoria: string
  total: number
}
export interface PercentualDespesa {
  categoria: string
  percentual: number
}

export interface DREResponse {
  receitas: {
    categorias: CategoriaDRE[]
    total: number
  }
  despesas: {
    categorias: CategoriaDRE[]
    total: number
  }
  resultadoMes: number
  comparacaoMesAnterior: {
    mesAtual: number
    mesAnterior: number
    variacaoPercentual: number
  }
  percentualDespesas: PercentualDespesa[]
}

export async function getDRE(mes?: number, ano?: number): Promise<DREResponse> {
  const params = new URLSearchParams()
  if (mes) params.append('mes', String(mes))
  if (ano) params.append('ano', String(ano))
  
  const { data } = await api.get<DREResponse>(`/dre?${params.toString()}`)
  return data
}