import { api } from './api'

export interface OrigemResumo {
  receitas: number
  despesas: number
  saldo: number
}

export interface DASEstimado {
  tipoTributacao: string | null
  faturamentoMensal: number
  percentualEstimado: number
  dasEstimado: number
  aviso: string
}

export interface ProjecaoFaturamento {
  mediaMensalUltimos3Meses: number
  projecaoAnual: number
  percentualLimiteMEI: number
  mensagem: string
}

export interface TopCategoria {
  categoriaId: number
  categoria: string
  total: number
}

export interface FaturamentoMensal {
  mes: number
  total: number
}

export interface CategoriaTransacao {
  id: number
  nome: string
  tipo: string
  origem: string
}

export interface EmpresaTransacao {
  id: number
  nome: string
  cnpj: string | null
}

export interface TransacaoRecente {
  id: number
  tipo: 'RECEITA' | 'DESPESA'
  origem: 'PJ' | 'PF'
  valor: string
  descricao: string
  data: string
  createdAt: string
  empresaId: number
  categoriaId: number
  categoria: CategoriaTransacao
  empresa: EmpresaTransacao
}

export interface AlertaPendente {
  id: number
  tipo: string
  mensagem: string
  data_alerta: string
  lido: boolean
  createdAt: string
  empresaId: number
}

export interface DashboardResponse {
  totalReceitas: number
  totalDespesas: number
  lucro: number
  saldo: number
  quantidadeTransacoes: number
  transacoesRecentes: TransacaoRecente[]
  alertasPendentes: AlertaPendente[]
  faturamentoMensal: FaturamentoMensal[]
  despesasMensais: FaturamentoMensal[]
  topCategorias: TopCategoria[]
  pj: OrigemResumo
  pf: OrigemResumo
  dasEstimado: DASEstimado
  projecaoFaturamento: ProjecaoFaturamento
}

export async function getDashboard(empresaId: number): Promise<DashboardResponse> {
  const { data } = await api.get<DashboardResponse>(`/dashboard?empresaId=${empresaId}`)
  return data
}