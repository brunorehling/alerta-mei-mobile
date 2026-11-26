import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Band, BandAction, ErroCarga, Segmented, Skeleton, Station, type Tone } from '../../components/am';
import { Font, FontSize, Spacing } from '../../constants/theme';
import { createThemedStyles } from '../../hooks/use-app-theme';
import { getAlertas, marcarComoLido as marcarComoLidoApi, type AlertaResponse } from '../../services/alertas';

const status: Record<string, { tone: Tone; rotulo: string }> = {
  critico: { tone: 'vermelha', rotulo: 'Urgente' },
  aviso: { tone: 'amarela', rotulo: 'Atenção' },
  ok: { tone: 'verde', rotulo: 'Limite' },
  info: { tone: 'azul', rotulo: 'Aviso' },
}

const getStatus = (tipo: string) => {
  if (tipo === 'CRITICO') return status.critico
  if (tipo === 'AVISO' || tipo === 'DAS') return status.aviso
  if (tipo === 'LIMITE') return status.ok
  return status.info
}

export default function Alertas() {
  const [alertas, setAlertas] = useState<AlertaResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<'todos' | 'nao_lidos'>('todos')
  const s = useStyles()

  const [erro, setErro] = useState(false)

  const carregarAlertas = () => {
    setLoading(true)
    setErro(false)
    getAlertas()
      .then(setAlertas)
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregarAlertas()
  }, [])

  const filtrados = alertas.filter(a => filtro === 'todos' || !a.lido)
  const naoLidos = alertas.filter(a => !a.lido).length

  const marcarLido = async (id: number) => {
    setAlertas(prev => prev.map(a => a.id === id ? { ...a, lido: true } : a))
    try {
      await marcarComoLidoApi(id)
    } catch {
      carregarAlertas()
    }
  }

  const marcarTodosLidos = async () => {
    const idsNaoLidos = alertas.filter(a => !a.lido).map(a => a.id)
    setAlertas(prev => prev.map(a => ({ ...a, lido: true })))
    try {
      await Promise.all(idsNaoLidos.map(id => marcarComoLidoApi(id)))
    } catch {
      carregarAlertas()
    }
  }

  const formatarData = (dataISO: string) =>
    new Date(dataISO).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

  if (loading) {
    return (
      <View style={s.screen}>
        <Band title="Alertas" />
        <View style={{ padding: Spacing.screenX, gap: Spacing.lg }}>
          <Skeleton w={180} h={34} />
          {[1, 2, 3].map(i => <Skeleton key={i} h={72} />)}
        </View>
      </View>
    )
  }

  // Sem isso, uma falha mostraria "Nenhum alerta" e esconderia os pendentes
  if (erro) {
    return (
      <View style={s.screen}>
        <Band title="Alertas" />
        <ErroCarga onTentar={carregarAlertas} />
      </View>
    )
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Band
        title="Alertas"
        right={naoLidos > 0 ? <BandAction label="Marcar todos como lidos" onPress={marcarTodosLidos} /> : 'Tudo em dia'}
      />

      <Segmented
        style={s.filtro}
        value={filtro}
        onChange={setFiltro}
        options={[
          { label: 'Todos', value: 'todos' },
          { label: naoLidos > 0 ? `Não lidos (${naoLidos})` : 'Não lidos', value: 'nao_lidos' },
        ]}
      />

      {filtrados.length === 0 ? (
        <Text style={s.vazio}>
          {filtro === 'nao_lidos' ? 'Tudo em dia. Nenhum alerta não lido.' : 'Nenhum alerta por enquanto.'}
        </Text>
      ) : (
        filtrados.map((alerta, i) => {
          const st = getStatus(alerta.tipo)
          return (
            <View
              key={alerta.id}
              style={[s.alerta, i === filtrados.length - 1 && s.alertaUltimo, alerta.lido && s.lido]}
            >
              <View style={{ marginTop: 2 }}>
                <Station tone={st.tone} size={16} />
              </View>
              <View style={s.corpo}>
                <Text style={s.rotulo}>{st.rotulo}</Text>
                <View style={s.tituloLinha}>
                  <Text style={s.titulo}>{alerta.tipo}</Text>
                  <Text style={s.data}>{formatarData(alerta.data_alerta)}</Text>
                </View>
                <Text style={s.mensagem}>{alerta.mensagem}</Text>
                {!alerta.lido && (
                  <Pressable onPress={() => marcarLido(alerta.id)} hitSlop={10} style={s.marcar} accessibilityRole="button">
                    <Text style={s.marcarTexto}>Marcar como lido</Text>
                  </Pressable>
                )}
              </View>
            </View>
          )
        })
      )}
    </ScrollView>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: Spacing.xxl },
  filtro: { marginHorizontal: Spacing.screenX, marginTop: 14, marginBottom: Spacing.sm },
  vazio: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted, textAlign: 'center', paddingVertical: 48 },

  alerta: {
    flexDirection: 'row', gap: 14, paddingHorizontal: Spacing.screenX, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  alertaUltimo: { borderBottomWidth: 0 },
  lido: { opacity: 0.5 },
  corpo: { flex: 1 },
  rotulo: { fontFamily: Font.display, fontSize: 11, color: c.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  tituloLinha: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  titulo: { flex: 1, fontFamily: Font.bold, fontSize: FontSize.base, color: c.text },
  data: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.muted },
  mensagem: { fontFamily: Font.regular, fontSize: FontSize.body, lineHeight: 20, color: c.text2, marginTop: 4 },
  marcar: { alignSelf: 'flex-start', marginTop: Spacing.sm, minHeight: 32, justifyContent: 'center' },
  marcarTexto: { fontFamily: Font.bold, fontSize: FontSize.small, color: c.azulTxt },
}))
