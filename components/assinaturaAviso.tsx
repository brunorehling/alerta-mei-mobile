import { Pressable, Text, View } from 'react-native'
import { Font, FontSize, Spacing } from '../constants/theme'
import { useAssinatura } from '../contexts/AssinaturaContext'
import { createThemedStyles, useColors } from '../hooks/use-app-theme'

// Faixa de borda a borda logo abaixo do cabeçalho: fim do teste (amarela)
// ou acesso somente leitura (vermelha).
export default function AssinaturaAviso() {
  const { assinatura, assinar } = useAssinatura()
  const s = useStyles()
  const c = useColors()
  if (!assinatura) return null

  let texto: string
  let fundo: string
  let tinta: string
  if (assinatura.readOnly) {
    texto = `${assinatura.status === 'CANCELED' ? 'Sua assinatura foi cancelada.' : 'Seu período de acesso terminou.'} Você pode consultar seus dados, mas não pode criar, editar ou excluir.`
    fundo = c.vermelhaSoft
    tinta = c.text
  } else if (assinatura.showTrialEndingAlert) {
    const dias = assinatura.daysRemaining
    texto = dias === 0 ? 'Seu teste termina hoje.' : `Seu teste termina em ${dias} ${dias === 1 ? 'dia' : 'dias'}.`
    fundo = c.amarelaSoft
    tinta = c.text
  } else {
    return null
  }

  return (
    <View style={[s.aviso, { backgroundColor: fundo, borderBottomColor: c.rule }]}>
      <Text style={[s.texto, { color: tinta }]}>{texto}</Text>
      <Pressable onPress={assinar} hitSlop={10} accessibilityRole="button">
        <Text style={[s.acao, { color: tinta }]}>Assinar</Text>
      </Pressable>
    </View>
  )
}

const useStyles = createThemedStyles(() => ({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screenX,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  texto: { flex: 1, fontFamily: Font.regular, fontSize: FontSize.small, lineHeight: 18 },
  acao: { fontFamily: Font.semibold, fontSize: FontSize.small, textDecorationLine: 'underline' },
}))
