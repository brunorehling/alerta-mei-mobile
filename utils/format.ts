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
