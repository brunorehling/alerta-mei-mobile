import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { Alert, FlatList, KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import { Band, Sign } from '../components/am'
import LancamentoForm, { type DadosLancamento } from '../components/lancamentoForm'
import PendenteItem from '../components/pendenteItem'
import { Font, FontSize, Radius, Spacing } from '../constants/theme'
import { createThemedStyles } from '../hooks/use-app-theme'
import { useAlturaTeclado } from '../hooks/use-teclado'
import { usePendentes } from '../hooks/use-pendentes'
import { salvarLancamentoLocal } from '../services/LocalDB'
import { carregarDadosOffline } from '../services/offlineCache'

export default function LancamentosOffline() {
  const pendentes = usePendentes()
  const [empresaId, setEmpresaId] = useState<number | null>(null)
  const s = useStyles()
  const teclado = useAlturaTeclado()
  const extraAndroid = Platform.OS === 'android' ? teclado : 0

  useEffect(() => {
    carregarDadosOffline()
      .then(dados => setEmpresaId(dados?.empresa.id ?? null))
      .catch(() => {})
  }, [])

  const salvar = async ({ tipo, origem, valor, descricao }: DadosLancamento) => {
    salvarLancamentoLocal({
      tipo,
      origem,
      valor,
      descricao,
      data: new Date().toISOString(),
      categoriaId: null,
      categoriaNome: null,
      empresaId,
    })
    Alert.alert('Salvo no aparelho', 'Quando a internet voltar, entre no app, escolha a categoria e o lançamento será enviado.')
  }

  const cabecalho = (
    <View>
      <Band title="Sem conexão" />
      <View style={s.corpo}>
        <Text style={s.descricao}>
          Lance agora e ele fica salvo no aparelho. Quando a internet voltar, entre no app e complete a categoria para enviar.
        </Text>

        <View style={s.form}>
          <LancamentoForm categorias={[]} onSalvar={salvar} categoriaDepois />
        </View>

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
        contentContainerStyle={[s.lista, { paddingBottom: 40 + extraAndroid }]}
        ListFooterComponent={pendentes.length > 0 ? <View style={s.pendentesFim} /> : undefined}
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
