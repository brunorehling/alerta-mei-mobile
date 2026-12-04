import AsyncStorage from '@react-native-async-storage/async-storage'
import axios, { isAxiosError } from 'axios'

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use( async(config) => {
  const token = await AsyncStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// O backend responde 403 SUBSCRIPTION_REQUIRED quando o trial/assinatura expirou
// e o usuário tenta criar, editar ou excluir dados
export function assinaturaExigida(erro: unknown) {
  return (
    isAxiosError(erro) &&
    erro.response?.status === 403 &&
    erro.response.data?.errorCode === 'SUBSCRIPTION_REQUIRED'
  )
}

/** Mensagem para o usuário: a da API quando houver (ex.: 429, email já cadastrado), senão o texto padrão. */
export function mensagemDeErro(erro: unknown, padrao: string) {
  if (!isAxiosError(erro)) return padrao
  if (!erro.response) return 'Não foi possível conectar ao servidor. Verifique sua internet.'
  const msg = erro.response.data?.message ?? erro.response.data?.error
  return typeof msg === 'string' && msg ? msg : padrao
}

type Listener = () => void
const bloqueioListeners = new Set<Listener>()

export function onAssinaturaExigida(listener: Listener) {
  bloqueioListeners.add(listener)
  return () => {
    bloqueioListeners.delete(listener)
  }
}

api.interceptors.response.use(
  response => response,
  erro => {
    if (assinaturaExigida(erro)) bloqueioListeners.forEach(listener => listener())
    return Promise.reject(erro)
  },
)
