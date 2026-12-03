import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Band, BandAction, ErroCarga, Skeleton, Station, type Tone } from '../../components/am';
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
  if (tipo === 'CRITICO' || tipo === 'DESENQUADRAMENTO_MEI') return status.critico
  if (tipo === 'AVISO' || tipo === 'DAS' || tipo === 'DAS_COMPLEMENTAR') return status.aviso
  if (tipo === 'LIMITE') return status.ok
  return status.info
}

// Tipos com título legível; os demais aparecem como vêm da API
const TITULOS: Record<string, string> = {
  DAS_COMPLEMENTAR: 'DAS complementar',
  DESENQUADRAMENTO_MEI: 'Desenquadramento do MEI',
}

/** Alertas que levam para a tela do DAS. */
const TIPOS_DAS = new Set(['DAS', 'DAS_COMPLEMENTAR', 'DESENQUADRAMENTO_MEI'])

export default function Alertas() {
  const [alertas, setAlertas] = useState<AlertaResponse[]>([])
  const [loading, setLoading] = useState(true)
  const s = useStyles()

  const [erro, setErro] = useState(false)

  const carregarAlertas = () => {
    setLoading(true)
    setErro(false)
    // Só os não lidos: marcar como lido tira o alerta da lista
    getAlertas()
      .then(lista => setAlertas(lista.filter(a => !a.lido)))
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregarAlertas()
  }, [])

  const marcarLido = async (id: number) => {
    setAlertas(prev => prev.filter(a => a.id !== id))
    try {
      await marcarComoLidoApi(id)
    } catch {
      carregarAlertas()
    }
  }

  const marcarTodosLidos = async () => {
    const ids = alertas.map(a => a.id)
    setAlertas([])
    try {
      await Promise.all(ids.map(id => marcarComoLidoApi(id)))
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
        right={alertas.length > 0 ? <BandAction label="Marcar todos como lidos" onPress={marcarTodosLidos} /> : 'Tudo em dia'}
      />

      {alertas.length === 0 ? (
        <Text style={s.vazio}>Tudo em dia. Nenhum alerta novo.</Text>
      ) : (
        alertas.map((alerta, i) => {
          const st = getStatus(alerta.tipo)
          return (
            <View
              key={alerta.id}
              style={[s.alerta, i === alertas.length - 1 && s.alertaUltimo]}
            >
              <View style={{ marginTop: 2 }}>
                <Station tone={st.tone} size={16} />
              </View>
              <View style={s.corpo}>
                <Text style={s.rotulo}>{st.rotulo}</Text>
                <View style={s.tituloLinha}>
                  <Text style={s.titulo}>{TITULOS[alerta.tipo] ?? alerta.tipo}</Text>
                  <Text style={s.data}>{formatarData(alerta.data_alerta)}</Text>
                </View>
                <Text style={s.mensagem}>{alerta.mensagem}</Text>
                <View style={s.acoes}>
                  {TIPOS_DAS.has(alerta.tipo) && (
                    <Pressable onPress={() => router.push('/das')} hitSlop={10} style={s.marcar} accessibilityRole="button">
                      <Text style={s.marcarTexto}>Ver DAS</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={() => marcarLido(alerta.id)} hitSlop={10} style={s.marcar} accessibilityRole="button">
                    <Text style={s.marcarTexto}>Marcar como lido</Text>
                  </Pressable>
                </View>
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
  vazio: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted, textAlign: 'center', paddingVertical: 48 },

  alerta: {
    flexDirection: 'row', gap: 14, paddingHorizontal: Spacing.screenX, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  alertaUltimo: { borderBottomWidth: 0 },
  corpo: { flex: 1 },
  rotulo: { fontFamily: Font.semibold, fontSize: 11, color: c.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },
  tituloLinha: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  titulo: { flex: 1, fontFamily: Font.bold, fontSize: FontSize.base, color: c.text },
  data: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.muted },
  mensagem: { fontFamily: Font.regular, fontSize: FontSize.body, lineHeight: 20, color: c.text2, marginTop: 4 },
  acoes: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.xl },
  marcar: { alignSelf: 'flex-start', marginTop: Spacing.sm, minHeight: 32, justifyContent: 'center' },
  marcarTexto: { fontFamily: Font.bold, fontSize: FontSize.small, color: c.azulTxt },
}))
