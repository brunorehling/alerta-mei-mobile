import * as WebBrowser from 'expo-web-browser'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Alert, AppState } from 'react-native'
import { onAssinaturaExigida } from '../services/api'
import { getAssinaturaStatus, iniciarCheckout, type AssinaturaStatus } from '../services/assinatura'
import { useAuth } from './AuthContext'

interface AssinaturaContextType {
  assinatura: AssinaturaStatus | null
  readOnly: boolean
  recarregarAssinatura: () => Promise<AssinaturaStatus | null>
  assinar: () => Promise<void>
}

const AssinaturaContext = createContext<AssinaturaContextType>({
  assinatura: null,
  readOnly: false,
  recarregarAssinatura: async () => null,
  assinar: async () => {},
})

export function AssinaturaProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [assinatura, setAssinatura] = useState<AssinaturaStatus | null>(null)
  const alertaAberto = useRef(false)

  const recarregarAssinatura = () =>
    getAssinaturaStatus()
      .then(data => { setAssinatura(data); return data })
      .catch(() => null)

  const assinar = async () => {
    try {
      const url = await iniciarCheckout()
      await WebBrowser.openBrowserAsync(url)
    } catch {
      Alert.alert('Erro', 'Não foi possível iniciar o pagamento. Tente novamente.')
    } finally {
      await recarregarAssinatura()
    }
  }

  useEffect(() => {
    if (!user) {
      setAssinatura(null)
      return
    }
    recarregarAssinatura()

    const sub = AppState.addEventListener('change', estado => {
      if (estado === 'active') recarregarAssinatura()
    })
    return () => sub.remove()
  }, [user])

  useEffect(() => {
    return onAssinaturaExigida(() => {
      recarregarAssinatura()
      if (alertaAberto.current) return
      alertaAberto.current = true
      Alert.alert(
        'Assinatura necessária',
        'Seu período de acesso terminou. Você pode consultar seus dados, mas para criar, editar ou excluir é preciso ativar a assinatura.',
        [
          { text: 'Agora não', style: 'cancel', onPress: () => { alertaAberto.current = false } },
          { text: 'Assinar', onPress: () => { alertaAberto.current = false; assinar() } },
        ],
        { onDismiss: () => { alertaAberto.current = false } },
      )
    })
  }, [])

  return (
    <AssinaturaContext.Provider value={{
      assinatura,
      readOnly: assinatura?.readOnly ?? false,
      recarregarAssinatura,
      assinar,
    }}>
      {children}
    </AssinaturaContext.Provider>
  )
}

export const useAssinatura = () => useContext(AssinaturaContext)
