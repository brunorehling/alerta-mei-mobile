import { api } from "./api";

export type StatusDas = "PAGO" | "EM_ABERTO" | "ATRASADO";

export interface CompetenciaDas {
  competencia: string;
  vencimento: string;
  diasParaVencimento: number | null;
  valorEstimado: number;
  status: StatusDas;
  pagoEm: string | null;
  valorPago: number | null;
}

export type SituacaoLimiteMEI =
  | "DENTRO_DO_LIMITE"
  | "EXCESSO_ATE_20"
  | "EXCESSO_ACIMA_20";

export interface DasComplementar {
  situacao: SituacaoLimiteMEI;
  faturamentoAnual: number;
  limiteAnual: number;
  limiteComTolerancia: number;
  excesso: number;
  percentualExcesso: number;
  aliquota: number;
  valorEstimado: number | null;
  mensagem: string;
  aviso: string;
}

export interface DasResumo {
  empresaId: number;
  ano: number;
  /** null quando a empresa não tem CNPJ cadastrado */
  cnpj: string | null;
  tipoTributacao: "COMERCIO" | "INDUSTRIA" | "SERVICO" | "COMERCIO_SERVICO";
  links: { pgmei: string; dasnSimei: string; portalEmpreendedor: string };
  proximo: CompetenciaDas | null;
  atrasados: number;
  competencias: CompetenciaDas[];
  complementar: {
    atual: DasComplementar;
    projecao: DasComplementar | null;
  };
}

export async function getDas(
  empresaId: number,
  ano?: number,
): Promise<DasResumo> {
  const { data } = await api.get<DasResumo>(`/empresas/${empresaId}/das`, {
    params: ano ? { ano } : undefined,
  });
  return data;
}

export async function marcarDasPago(
  empresaId: number,
  competencia: string,
  dados: { pagoEm?: string; valor?: number } = {},
): Promise<CompetenciaDas> {
  const { data } = await api.put<CompetenciaDas>(
    `/empresas/${empresaId}/das/${competencia}/pagamento`,
    dados,
  );
  return data;
}

export async function desmarcarDasPago(
  empresaId: number,
  competencia: string,
): Promise<void> {
  await api.delete(`/empresas/${empresaId}/das/${competencia}/pagamento`);
}
