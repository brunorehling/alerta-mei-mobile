import { api } from './api'

export type StatusAssinatura = 'TRIAL' | 'PENDING' | 'ACTIVE' | 'READ_ONLY' | 'CANCELED'

export interface AssinaturaStatus {
  id: number
  status: StatusAssinatura
  trialStart: string
  trialEnd: string
  subscriptionStart: string | null
  subscriptionEnd: string | null
  valorMensal: string | number
  periodoAtivo: boolean
  daysRemaining: number
  showTrialEndingAlert: boolean
  trialExpired: boolean
  readOnly: boolean
  canSubscribe: boolean
}

export async function getAssinaturaStatus(): Promise<AssinaturaStatus> {
  const { data } = await api.get<{ assinatura: AssinaturaStatus }>('/assinatura/status')
  return data.assinatura
}

export async function iniciarCheckout(): Promise<string> {
  const { data } = await api.post<{ url: string }>('/assinatura/assinar')
  return data.url
}
