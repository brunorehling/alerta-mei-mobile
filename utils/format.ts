export const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtInt = (val: number) =>
  val.toLocaleString('pt-BR', { maximumFractionDigits: 0 })

export const fmtPct = (val: number, casas = 1) =>
  val.toFixed(casas).replace('.', ',')

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

const doisDigitos = (n: number) => String(n).padStart(2, '0')

export const diaLocal = (d: Date) =>
  `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`

/**
 * Dia de um lançamento. Meia-noite UTC exata é uma data sem hora (lançamentos antigos do web)
 * e não muda com o fuso. O resto é um instante (mobile, Pluggy) e vale o dia local.
 */
export const diaDoLancamento = (iso: string) =>
  /T00:00:00(\.000)?Z$/.test(iso) ? iso.slice(0, 10) : diaLocal(new Date(iso))

/** Date ao meio-dia local do dia do lançamento, para usar getDate/getMonth/getDay sem erro de fuso. */
export const dataDoLancamento = (iso: string) => new Date(`${diaDoLancamento(iso)}T12:00:00`)

export const dataCurta = (iso: string) => {
  const d = dataDoLancamento(iso)
  return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3).toLowerCase()}`
}

/** Moeda completa ("R$ 1.234,56"). */
export const brl = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/** Data pura "AAAA-MM-DD" em "21/12/2026", sem passar por Date (evita cair no dia anterior pelo fuso). */
export const dataPura = (iso: string) => {
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

/** Competência "AAAA-MM" por extenso: "novembro de 2026" (ou só "novembro" com comAno = false). */
export const competenciaPorExtenso = (competencia: string, comAno = true) => {
  const [ano, mes] = competencia.split('-')
  const nome = MESES[Number(mes) - 1]?.toLowerCase() ?? competencia
  return comAno ? `${nome} de ${ano}` : nome
}

/** Prazo do DAS a partir de diasParaVencimento, que já vem calculado pela API (negativo = atrasado). */
export const prazoDas = (dias: number | null) => {
  if (dias === null) return ''
  if (dias === 0) return 'vence hoje'
  if (dias === 1) return 'vence amanhã'
  if (dias > 1) return `faltam ${dias} dias`
  const atraso = Math.abs(dias)
  return `${atraso} ${atraso === 1 ? 'dia' : 'dias'} de atraso`
}
