import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from './api'
import { limparPendentes } from './LocalDB'
import { limparDadosOffline } from './offlineCache'

const USUARIO_KEY = 'usuario'

interface LoginPayload {
  email: string
  senha: string
}

interface RegisterPayload {
  nome: string
  email: string
  senha: string
  confirmarSenha: string
  aceiteTermos: true
}

interface AuthResponse {
  token: string
  usuario: {
    id: string
    nome: string
    email: string
  }
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', payload)
  await AsyncStorage.setItem('token', data.token)
  await AsyncStorage.setItem(USUARIO_KEY, JSON.stringify(data.usuario))
  return data
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', payload)
  await AsyncStorage.setItem('token', data.token)
  await AsyncStorage.setItem(USUARIO_KEY, JSON.stringify(data.usuario))
  return data
}

// Remove só a sessão (token + usuário salvo), sem apagar os lançamentos offline
export async function esquecerSessao() {
  await AsyncStorage.multiRemove(['token', USUARIO_KEY])
}

export async function logout() {
  await esquecerSessao()
  await limparDadosOffline()
}

export async function getToken() {
  return await AsyncStorage.getItem('token')
}

export async function getMe() {
  const { data } = await api.get('/auth/me')
  await AsyncStorage.setItem(USUARIO_KEY, JSON.stringify(data))
  return data
}

// Usuário salvo do último login/getMe, para abrir o app sem esperar o servidor
export async function getUsuarioSalvo() {
  try {
    const salvo = await AsyncStorage.getItem(USUARIO_KEY)
    return salvo ? JSON.parse(salvo) : null
  } catch {
    return null
  }
}

export async function isAuthenticated() {
  const token = await AsyncStorage.getItem('token')
  return !!token
}

export async function forgotPassword(email: string): Promise<string> {
  const { data } = await api.post<{ message: string }>('/auth/forgot-password', { email })
  return data.message
}

export async function resetPassword(payload: {
  token: string
  novaSenha: string
  confirmarNovaSenha: string
}): Promise<string> {
  const { data } = await api.post<{ message: string }>('/auth/reset-password', payload)
  return data.message
}

/**
 * Troca a senha de quem está logado. O servidor invalida os tokens antigos e devolve um novo,
 * que já fica salvo aqui para a sessão continuar.
 */
export async function changePassword(payload: {
  senhaAtual: string
  novaSenha: string
  confirmarNovaSenha: string
}): Promise<string> {
  const { data } = await api.post<AuthResponse & { message: string }>('/auth/change-password', payload)
  await AsyncStorage.setItem('token', data.token)
  return data.message
}

/**
 * Exclui a conta no servidor (pede a senha atual) e apaga tudo o que o app guardou no aparelho:
 * sessão, cache offline (AsyncStorage) e a fila de lançamentos do SQLite.
 */
export async function excluirConta(senha: string) {
  await api.delete('/auth/me', { data: { senha } })
  await limparArmazenamentoLocal()
}

export async function limparArmazenamentoLocal() {
  await AsyncStorage.clear()
  try {
    limparPendentes()
  } catch {
    // Sem a tabela ainda (nunca usou o modo offline): nada a apagar
  }
}
