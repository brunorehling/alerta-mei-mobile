import { z } from 'zod'

// Mesma regra da API (src/auth/schemas). A API é quem decide de verdade; aqui é só para avisar antes de enviar.
const SENHAS_COMUNS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  '87654321',
  '11111111',
  '00000000',
  'password',
  'senha123',
  'abc12345',
  'qwerty123',
  'alertamei',
  'mudar123',
])

export const temLetra = (senha: string) => /\p{L}/u.test(senha)
export const temNumero = (senha: string) => /\d/.test(senha)

export const senhaForte = z
  .string()
  .min(8, 'Use pelo menos 8 caracteres')
  .max(72, 'Use no máximo 72 caracteres')
  .refine(temLetra, 'Use pelo menos uma letra e um número')
  .refine(temNumero, 'Use pelo menos uma letra e um número')
  .refine(s => !SENHAS_COMUNS.has(s.toLowerCase()), 'Essa senha é muito comum')

/** A senha não pode ser o e-mail nem a parte antes do @. */
export function senhaIgualAoEmail(senha: string, email: string) {
  const e = email.trim().toLowerCase()
  if (!e) return false
  const s = senha.toLowerCase()
  return s === e || s === e.split('@')[0]
}
