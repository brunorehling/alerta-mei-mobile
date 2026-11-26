import { useEffect, useRef } from 'react'

// Aviso simples de "os lançamentos mudaram fora desta tela" (ex.: importação do Open Finance).
// As abas ficam montadas, então sem isso só mostrariam os dados novos ao reabrir o app.
type Listener = () => void
const listeners = new Set<Listener>()

export function avisarLancamentosMudaram() {
  listeners.forEach(listener => listener())
}

export function useLancamentosMudaram(recarregar: () => void) {
  const ref = useRef(recarregar)
  useEffect(() => {
    ref.current = recarregar
  })
  useEffect(() => {
    const listener = () => ref.current()
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])
}
