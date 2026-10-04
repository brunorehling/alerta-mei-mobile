import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from './api'
import { limparDadosOffline } from './offlineCache'

interface LoginPayload {
  email: string
  senha: string
}

interface RegisterPayload {
  nome: string
  email: string
  senha: string
  confirmarSenha: string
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
  return data
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', payload)
  console.log('Resposta do register:', JSON.stringify(data))
  await AsyncStorage.setItem('token', data.token)
  return data
}

export async function logout() {
  await AsyncStorage.removeItem('token')
  await limparDadosOffline()
}

export async function getToken() {
  return await AsyncStorage.getItem('token')
}

export async function getMe() {
  const { data } = await api.get('/auth/me')
  return data
}

export async function isAuthenticated() {
  const token = await AsyncStorage.getItem('token')
  return !!token
}