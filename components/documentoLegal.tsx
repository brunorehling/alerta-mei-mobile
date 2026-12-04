import { router } from 'expo-router'
import { Text, View } from 'react-native'
import type { DocumentoLegal as Documento } from '../content/legal'
import { Font, FontSize, Spacing } from '../constants/theme'
import { createThemedStyles } from '../hooks/use-app-theme'
import { AuthShell, AuthTitle, TextButton } from './am'

/** Tela de leitura dos Termos e da Política. Pública: abre sem login. */
export default function DocumentoLegal({ documento }: { documento: Documento }) {
  const s = useStyles()
  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/login'))

  return (
    <AuthShell>
      <View style={s.topo}>
        <TextButton label="Voltar" tone="muted" onPress={voltar} />
      </View>

      <AuthTitle title={documento.titulo} lead={documento.resumo} />
      <Text style={s.versao}>
        Versão {documento.versao} · {documento.data}
      </Text>

      {documento.secoes.map(secao => (
        <View key={secao.titulo} style={s.secao}>
          <Text style={s.secaoTitulo} accessibilityRole="header">
            {secao.titulo}
          </Text>
          {secao.paragrafos.map((p, i) => (
            <Text key={i} style={s.paragrafo}>
              {p}
            </Text>
          ))}
        </View>
      ))}

      <View style={s.rodape}>
        <TextButton label="Voltar" onPress={voltar} />
      </View>
    </AuthShell>
  )
}

const useStyles = createThemedStyles(c => ({
  topo: { alignSelf: 'flex-start', marginTop: -40, marginBottom: Spacing.sm },
  versao: {
    fontFamily: Font.medium,
    fontSize: FontSize.label,
    color: c.muted,
    marginTop: -20,
    marginBottom: Spacing.xl,
  },
  secao: { marginBottom: Spacing.xl },
  secaoTitulo: {
    fontFamily: Font.semibold,
    fontSize: FontSize.lg,
    color: c.text,
    marginBottom: Spacing.sm,
  },
  paragrafo: {
    fontFamily: Font.regular,
    fontSize: FontSize.body,
    lineHeight: 22,
    color: c.text2,
    marginBottom: Spacing.sm,
  },
  rodape: { alignItems: 'center', marginTop: Spacing.sm },
}))
