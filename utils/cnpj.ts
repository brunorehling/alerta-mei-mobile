// CNPJ numérico ou alfanumérico (emitido desde julho de 2026): 12 caracteres [0-9A-Z] + 2 dígitos
// verificadores. Mesma regra do backend e do web (src/utils/cnpj.ts nos dois).

const limpar = (valor: string) => valor.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14)

/** Máscara 00.000.000/0000-00 enquanto a pessoa digita (aceita letras nos 12 primeiros). */
export const mascaraCNPJ = (valor: string) => {
  const c = limpar(valor)
  return [c.slice(0, 2), c.slice(2, 5), c.slice(5, 8)].filter(Boolean).join('.')
    + (c.length > 8 ? `/${c.slice(8, 12)}` : '')
    + (c.length > 12 ? `-${c.slice(12)}` : '')
}

const digitoVerificador = (base: string) => {
  let peso = base.length - 7
  let soma = 0
  for (const caractere of base) {
    soma += (caractere.charCodeAt(0) - 48) * peso
    peso = peso === 2 ? 9 : peso - 1
  }
  const resto = soma % 11
  return resto < 2 ? 0 : 11 - resto
}

export const cnpjValido = (valor: string) => {
  const c = limpar(valor)
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1{13}$/.test(c)) return false
  const dv1 = digitoVerificador(c.slice(0, 12))
  return c.endsWith(`${dv1}${digitoVerificador(c.slice(0, 12) + dv1)}`)
}

/** Para exibir: "12345678000195" → "12.345.678/0001-95". */
export const formatarCNPJ = (cnpj: string) => (limpar(cnpj).length === 14 ? mascaraCNPJ(cnpj) : cnpj)
