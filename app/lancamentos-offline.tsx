import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LancamentoForm, { type DadosLancamento } from '../components/lancamentoForm'
import PendenteItem from '../components/pendenteItem'
import { FontSize, FontWeight, LetterSpacing, Palette, Radius, Spacing } from '../constants/theme'
import { usePendentes } from '../hooks/use-pendentes'
import { salvarLancamentoLocal } from '../services/LocalDB'
import { carregarDadosOffline, type DadosOffline } from '../services/offlineCache'

export default function LancamentosOffline() {
  const pendentes = usePendentes()
  const [dados, setDados] = useState<DadosOffline | null>(null)
  const [carregando, setCarregando] = useState(true)
  const insets = useSafeAreaInsets()

  useEffect(() => {
    carregarDadosOffline()
      .then(setDados)
      .catch(() => setDados(null))
      .finally(() => setCarregando(false))
  }, [])

  const salvar = async ({ categoria, ...lancamento }: DadosLancamento) => {
    if (!dados) throw new Error('Sem dados offline')
    salvarLancamentoLocal({
      ...lancamento,
      data: new Date().toISOString(),
      categoriaId: categoria.id,
      categoriaNome: categoria.nome,
      empresaId: dados.empresa.id,
    })
    Alert.alert('Salvo no aparelho', 'Será enviado automaticamente quando a internet voltar.')
  }

  const cabecalho = (
    <View style={{ paddingTop: insets.top + Spacing.screenTop, marginBottom: Spacing.sm }}>
      <Text style={styles.titulo}>Sem conexão</Text>
      <Text style={styles.descricao}>
        Seus lançamentos ficam salvos no aparelho e são enviados automaticamente quando a internet voltar.
      </Text>

      {carregando ? null : dados ? (
        <View style={styles.form}>
          <LancamentoForm categorias={dados.categorias} onSalvar={salvar} />
        </View>
      ) : (
        <View style={styles.aviso}>
          <View style={styles.avisoFaixa} />
          <Text style={styles.avisoTexto}>
            Para lançar sem internet, entre no app com conexão pelo menos uma vez para carregar sua empresa e categorias.
          </Text>
        </View>
      )}

      <Text style={styles.label}>
        Pendentes de envio ({pendentes.length})
      </Text>
    </View>
  )

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <FlatList
        data={pendentes}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={cabecalho}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => <PendenteItem item={item} />}
      />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  lista: {
    paddingHorizontal: Spacing.screenX,
    paddingBottom: 40,
    gap: Spacing.sm,
  },
  titulo: {
    color: Palette.text,
    fontSize: FontSize.title,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },
  descricao: {
    color: Palette.muted,
    fontSize: FontSize.small,
    lineHeight: 19,
    marginBottom: Spacing.xl,
  },
  form: {
    marginBottom: Spacing.xl,
  },
  aviso: {
    flexDirection: 'row',
    gap: Spacing.row,
    marginBottom: Spacing.xl,
  },
  avisoFaixa: {
    width: 3,
    borderRadius: Radius.track,
    backgroundColor: Palette.amber,
  },
  avisoTexto: {
    flex: 1,
    color: Palette.text,
    fontSize: FontSize.small,
    lineHeight: 19,
  },
  label: {
    color: Palette.muted,
    fontSize: FontSize.label,
    letterSpacing: LetterSpacing.label,
  },
})
