import { api } from './api'

export async function getInsightsIA(empresaId?: number): Promise<string[]> {
  const params = empresaId ? `?empresaId=${empresaId}` : ''
  const { data } = await api.get<{ insights: string[] }>(`/insights${params}`, {
    timeout: 60000,
  })
  return data.insights ?? []
}
