import { isAxiosError } from 'axios'
import { assinaturaExigida } from './api'
import { listarPendentes, registrarErroPendente, removerPendente } from './LocalDB'
import { createLancamento, lancamentoJaGravado } from './lancamentos'

export interface ResultadoSincronizacao {
  enviados: number
  falhas: number
}

let emAndamento: Promise<ResultadoSincronizacao> | null = null

// Envia os lançamentos pendentes da empresa. Chamadas concorrentes reaproveitam
// a mesma execução para não postar o mesmo lançamento duas vezes.
export function sincronizarPendentes(empresaId: number): Promise<ResultadoSincronizacao> {
  if (!emAndamento) {
    emAndamento = executar(empresaId).finally(() => {
      emAndamento = null
    })
  }
  return emAndamento
}

export function semConexao(erro: unknown) {
  return isAxiosError(erro) && !erro.response
}

async function executar(empresaId: number): Promise<ResultadoSincronizacao> {
  let enviados = 0
  let falhas = 0

  for (const p of listarPendentes()) {
    // Lançamentos feitos com outra conta neste aparelho ficam aguardando o login dela.
    if (p.empresaId !== null && p.empresaId !== empresaId) continue
    if (p.categoriaId === null) continue

    const payload = {
      tipo: p.tipo,
      origem: p.origem,
      valor: p.valor,
      descricao: p.descricao,
      data: p.data,
      empresaId,
      categoriaId: p.categoriaId,
    }

    try {
      // Se o servidor gravou e só a resposta se perdeu, não envia de novo
      if (!(await lancamentoJaGravado(payload))) await createLancamento(payload)
      removerPendente(p.id)
      enviados++
    } catch (erro) {
      // Sem conexão, sessão expirada ou assinatura inativa: interrompe e tenta de novo depois.
      if (
        semConexao(erro) ||
        assinaturaExigida(erro) ||
        (isAxiosError(erro) && erro.response?.status === 401)
      ) break

      const mensagem = isAxiosError(erro)
        ? erro.response?.data?.message ?? `Erro ${erro.response?.status}`
        : 'Erro desconhecido'
      registrarErroPendente(p.id, String(mensagem))
      falhas++
    }
  }

  return { enviados, falhas }
}
