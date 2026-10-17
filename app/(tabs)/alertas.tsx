import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontSize, FontWeight, Palette, Radius, Spacing } from '../../constants/theme';
import { getAlertas, marcarComoLido as marcarComoLidoApi, type AlertaResponse } from '../../services/alertas';

const statusCor = {
  ok: Palette.green,
  aviso: Palette.amber,
  info: Palette.faint,
  critico: Palette.red,
}

const getStatus = (tipo: string): keyof typeof statusCor => {
  if (tipo === 'CRITICO') return 'critico'
  if (tipo === 'AVISO' || tipo === 'DAS') return 'aviso'
  if (tipo === 'LIMITE') return 'ok'
  return 'info'
}

function AlertasSkeleton({ paddingTop }: { paddingTop: number }) {
  return (
    <View style={[styles.screen, styles.content, { paddingTop }]}>
      <View style={[styles.skeleton, { width: 90, height: 22, marginBottom: Spacing.xl }]} />
      {[1, 2, 3].map(i => (
        <View key={i} style={[styles.skeleton, { height: 64, marginBottom: Spacing.lg }]} />
      ))}
    </View>
  )
}

export default function Alertas() {
  const [alertas, setAlertas] = useState<AlertaResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<'todos' | 'nao_lidos'>('todos')
  const insets = useSafeAreaInsets()

  const carregarAlertas = () => {
    setLoading(true)
    getAlertas()
      .then(res => setAlertas(res.data))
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

  const formatarData = (dataISO: string) => new Date(dataISO).toLocaleDateString('pt-BR')

  const paddingTop = insets.top + Spacing.screenTop

  if (loading) return <AlertasSkeleton paddingTop={paddingTop} />

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop }]}>

      <View style={styles.topo}>
        <Text style={styles.titulo}>Alertas</Text>
        {naoLidos > 0 && (
          <TouchableOpacity onPress={marcarTodosLidos} hitSlop={8}>
            <Text style={styles.acao}>Marcar todos</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.subtitulo}>
        {naoLidos > 0 ? `${naoLidos} não lido${naoLidos > 1 ? 's' : ''}` : 'Tudo em dia'}
      </Text>

      <View style={styles.chips}>
        {(['todos', 'nao_lidos'] as const).map(f => (
          <TouchableOpacity
            key={f}
            onPress={() => setFiltro(f)}
            style={[styles.chip, filtro === f && styles.chipAtivo]}
          >
            <Text style={[styles.chipTexto, filtro === f && styles.chipTextoAtivo]}>
              {f === 'todos' ? 'Todos' : 'Não lidos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtrados.length === 0 ? (
        <Text style={styles.vazio}>Nenhum alerta pendente</Text>
      ) : (
        filtrados.map((alerta, i) => (
          <View
            key={alerta.id}
            style={[
              styles.alerta,
              i === filtrados.length - 1 && styles.alertaUltimo,
              alerta.lido && styles.lido,
            ]}
          >
            <View style={[styles.faixa, { backgroundColor: statusCor[getStatus(alerta.tipo)] }]} />
            <View style={styles.alertaCorpo}>
              <Text style={styles.alertaTitulo}>{alerta.tipo}</Text>
              <Text style={styles.alertaMensagem}>{alerta.mensagem}</Text>
              <Text style={styles.alertaData}>{formatarData(alerta.data_alerta)}</Text>
              {!alerta.lido && (
                <TouchableOpacity
                  onPress={() => marcarLido(alerta.id)}
                  style={styles.marcar}
                  hitSlop={8}
                >
                  <Text style={styles.acao}>Marcar como lido</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))
      )}

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  content: {
    paddingHorizontal: Spacing.screenX,
    paddingBottom: Spacing.xxl,
  },
  skeleton: {
    backgroundColor: Palette.hairline,
    borderRadius: Radius.bar,
  },
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  titulo: {
    color: Palette.text,
    fontSize: FontSize.title,
    fontWeight: FontWeight.medium,
  },
  subtitulo: {
    color: Palette.muted,
    fontSize: FontSize.small,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  acao: {
    color: Palette.muted,
    fontSize: FontSize.label,
  },
  chips: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Palette.hairline,
    borderRadius: Radius.chip,
  },
  chipAtivo: {
    borderColor: Palette.borderStrong,
  },
  chipTexto: {
    color: Palette.muted,
    fontSize: FontSize.label,
  },
  chipTextoAtivo: {
    color: Palette.text,
  },
  vazio: {
    color: Palette.muted,
    fontSize: FontSize.body,
    textAlign: 'center',
    paddingVertical: Spacing.xxl + Spacing.lg,
  },
  alerta: {
    flexDirection: 'row',
    gap: Spacing.row,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
  },
  alertaUltimo: {
    borderBottomWidth: 0,
  },
  lido: {
    opacity: 0.5,
  },
  faixa: {
    width: 3,
    borderRadius: Radius.track,
  },
  alertaCorpo: {
    flex: 1,
  },
  alertaTitulo: {
    color: Palette.text,
    fontSize: FontSize.base,
    marginBottom: Spacing.xs,
  },
  alertaMensagem: {
    color: Palette.muted,
    fontSize: FontSize.small,
    lineHeight: 19,
  },
  alertaData: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    marginTop: 6,
  },
  marcar: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
  },
})
