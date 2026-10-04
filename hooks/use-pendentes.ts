import { useSyncExternalStore } from 'react'
import { assinarPendentes, listarPendentes } from '@/services/LocalDB'

export function usePendentes() {
  return useSyncExternalStore(assinarPendentes, listarPendentes)
}
