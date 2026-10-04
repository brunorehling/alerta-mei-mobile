import AsyncStorage from '@react-native-async-storage/async-storage'
import type { EmpresaResponse } from './empresa'
import type { CategoriaResponse } from './lancamentos'

// Guarda a última empresa/categorias carregadas para que a tela offline
// consiga montar um lançamento válido sem acesso à API.
const CHAVE_EMPRESA = 'offline:empresa'
const CHAVE_CATEGORIAS = 'offline:categorias'

export interface DadosOffline {
  empresa: EmpresaResponse
  categorias: CategoriaResponse[]
}

export async function salvarEmpresaOffline(empresa: EmpresaResponse) {
  await AsyncStorage.setItem(CHAVE_EMPRESA, JSON.stringify(empresa))
}

export async function salvarCategoriasOffline(categorias: CategoriaResponse[]) {
  await AsyncStorage.setItem(CHAVE_CATEGORIAS, JSON.stringify(categorias))
}

export async function carregarDadosOffline(): Promise<DadosOffline | null> {
  const [[, empresa], [, categorias]] = await AsyncStorage.multiGet([CHAVE_EMPRESA, CHAVE_CATEGORIAS])
  if (!empresa) return null
  return {
    empresa: JSON.parse(empresa),
    categorias: categorias ? JSON.parse(categorias) : [],
  }
}

export async function limparDadosOffline() {
  await AsyncStorage.multiRemove([CHAVE_EMPRESA, CHAVE_CATEGORIAS])
}
