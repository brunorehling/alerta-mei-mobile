import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { Alert, FlatList, KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import { Band, Notice, Sign } from '../components/am'
import LancamentoForm, { type DadosLancamento } from '../components/lancamentoForm'
import PendenteItem from '../components/pendenteItem'
import { Font, FontSize, Radius, Spacing } from '../constants/theme'
import { createThemedStyles } from '../hooks/use-app-theme'
import { usePendentes } from '../hooks/use-pendentes'
import { salvarLancamentoLocal } from '../services/LocalDB'
import { carregarDadosOffline, type DadosOffline } from '../services/offlineCache'

export default function LancamentosOffline() {
  const pendentes = usePendentes()
  const [dados, setDados] = useState<DadosOffline | null>(null)
  const [carregando, setCarregando] = useState(true)
  const s = useStyles()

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
    <View>
      <Band title="Sem conexão" />
      <View style={s.corpo}>
        <Text style={s.descricao}>
          Seus lançamentos ficam salvos no aparelho e são enviados sozinhos quando a internet voltar.
        </Text>

        {carregando ? null : dados ? (
          <View style={s.form}>
            <LancamentoForm categorias={dados.categorias} onSalvar={salvar} />
          </View>
        ) : (
          <View style={s.form}>
            <Notice tone="amarela">
              <Text style={s.avisoTexto}>
                Para lançar sem internet, entre no app com conexão pelo menos uma vez para carregar sua empresa e categorias.
              </Text>
            </Notice>
          </View>
        )}

        <Sign>Aguardando envio ({pendentes.length})</Sign>
      </View>
    </View>
  )

  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <FlatList
        data={pendentes}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={cabecalho}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.lista}
        ListFooterComponent={pendentes.length > 0 ? <View style={s.pendentesFim} /> : null}
        renderItem={({ item, index }) => (
          <View style={[s.pendenteWrap, index === 0 && s.pendenteTopo]}>
            <PendenteItem item={item} />
          </View>
        )}
      />
    </KeyboardAvoidingView>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  lista: { paddingBottom: 40 },
  corpo: { paddingHorizontal: Spacing.screenX, paddingTop: Spacing.lg },
  descricao: { fontFamily: Font.regular, fontSize: FontSize.body, lineHeight: 20, color: c.text2, marginBottom: Spacing.xl },
  form: { marginBottom: Spacing.xl },
  avisoTexto: { fontFamily: Font.regular, fontSize: FontSize.body, lineHeight: 20, color: c.text },
  pendenteWrap: {
    marginHorizontal: Spacing.screenX, backgroundColor: c.amarelaSoft,
    borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.amarelaLine,
  },
  pendenteTopo: { marginTop: Spacing.sm, borderTopLeftRadius: Radius.input, borderTopRightRadius: Radius.input, overflow: 'hidden' },
  pendentesFim: {
    height: 10, marginHorizontal: Spacing.screenX, backgroundColor: c.amarelaSoft, borderWidth: 1, borderTopWidth: 0,
    borderColor: c.amarelaLine, borderBottomLeftRadius: Radius.input, borderBottomRightRadius: Radius.input,
  },
}))
