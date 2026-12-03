import { router } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { Font, FontSize, Spacing } from '../constants/theme'
import { useEmpresa } from '../contexts/empresaContext'
import { createThemedStyles } from '../hooks/use-app-theme'
import { usePendentes } from '../hooks/use-pendentes'

export default function PendentesAviso() {
  const { empresa } = useEmpresa()
  const s = useStyles()
  const faltando = usePendentes().filter(p =>
    p.categoriaId === null && (p.empresaId === null || p.empresaId === empresa?.id)
  ).length

  if (faltando === 0) return null

  return (
    <View style={s.aviso}>
      <Text style={s.texto}>
        {faltando === 1
          ? '1 lançamento feito offline precisa de categoria para ser enviado.'
          : `${faltando} lançamentos feitos offline precisam de categoria para serem enviados.`}
      </Text>
      <Pressable onPress={() => router.navigate('/lancamentos')} hitSlop={10} accessibilityRole="button">
        <Text style={s.acao}>Completar</Text>
      </Pressable>
    </View>
  )
}

const useStyles = createThemedStyles(c => ({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screenX,
    paddingVertical: 10,
    backgroundColor: c.amarelaSoft,
    borderBottomWidth: 1,
    borderBottomColor: c.rule,
  },
  texto: { flex: 1, fontFamily: Font.regular, fontSize: FontSize.small, lineHeight: 18, color: c.text },
  acao: { fontFamily: Font.semibold, fontSize: FontSize.small, color: c.text, textDecorationLine: 'underline' },
}))
