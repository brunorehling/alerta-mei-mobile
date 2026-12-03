import { useEffect, useRef } from 'react'

// Aviso simples de "os lançamentos mudaram fora desta tela" (ex.: importação do Open Finance).
// As abas ficam montadas, então sem isso só mostrariam os dados novos ao reabrir o app.
type Listener = () => void
const listeners = new Set<Listener>()

export function avisarLancamentosMudaram() {
  listeners.forEach(listener => listener())
}

function useOuvinte(conjunto: Set<Listener>, recarregar: () => void) {
  const ref = useRef(recarregar)
  useEffect(() => {
    ref.current = recarregar
  })
  useEffect(() => {
    const listener = () => ref.current()
    conjunto.add(listener)
    return () => {
      conjunto.delete(listener)
    }
  }, [conjunto])
}

export function useLancamentosMudaram(recarregar: () => void) {
  useOuvinte(listeners, recarregar)
}

// "Já paguei" / "Desfazer" na tela do DAS: o card do Início precisa recarregar o próximo DAS
const dasListeners = new Set<Listener>()

export function avisarDasMudou() {
  dasListeners.forEach(listener => listener())
}

export function useDasMudou(recarregar: () => void) {
  useOuvinte(dasListeners, recarregar)
}
