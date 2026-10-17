import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  FontSize,
  FontWeight,
  LetterSpacing,
  Palette,
  Radius,
  Spacing,
} from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpresa } from '../../contexts/empresaContext';
import { getDashboard, type DashboardResponse } from '../../services/dashboard';
import { getInsightsIA } from '../../services/insights';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const fmtInt = (val: number) =>
  val.toLocaleString('pt-BR', { maximumFractionDigits: 0 })

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

const dataCurta = (iso: string) => {
  const d = new Date(iso)
  return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3).toLowerCase()}`
}

export default function Dashboard() {
  const { user } = useAuth()
  const { empresa } = useEmpresa()
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [insights, setInsights] = useState<string[]>([])
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [insightsErro, setInsightsErro] = useState(false)
  const insets = useSafeAreaInsets()

   useEffect( () => {
      if (!empresa) return
      setLoading(true)
      getDashboard()
        .then(setDashboard)
        .finally(() => setLoading(false))
    }, [empresa])

  const carregarInsights = () => {
    if (!empresa) return
    setInsightsLoading(true)
    setInsightsErro(false)
    getInsightsIA(empresa.id)
      .then(setInsights)
      .catch(() => setInsightsErro(true))
      .finally(() => setInsightsLoading(false))
  }

  useEffect(carregarInsights, [empresa])

  const totalReceitas = dashboard?.totalReceitas ?? 0
  const totalDespesas = dashboard?.totalDespesas ?? 0
  const lucro = dashboard?.lucro ?? 0
  const percentualLimite = dashboard?.projecaoFaturamento.percentualLimiteMEI ?? 0
  const projecaoAnual = dashboard?.projecaoFaturamento.projecaoAnual ?? 0
  const limiteAnual = 81000
  const valorRestante = limiteAnual - projecaoAnual

  const statusCor = percentualLimite >= 80 ? Palette.red : percentualLimite >= 50 ? Palette.amber : Palette.green

  const movimento = totalReceitas + totalDespesas
  const pctEntradas = movimento > 0 ? (totalReceitas / movimento) * 100 : 0
  const pctSaidas = movimento > 0 ? 100 - pctEntradas : 0

  const paddingTop = insets.top + Spacing.screenTop

if (loading) {
  return (
    <View style={[styles.screen, styles.content, { paddingTop }]}>
      <View style={[styles.skeleton, { width: 120, height: 16, marginBottom: Spacing.section }]} />
      <View style={[styles.skeleton, { width: 110, height: 12, marginBottom: Spacing.sm }]} />
      <View style={[styles.skeleton, { width: 220, height: 42, marginBottom: Spacing.section }]} />
      <View style={[styles.skeleton, { height: 8, marginBottom: Spacing.lg }]} />
      <View style={[styles.skeleton, { width: 160, height: 20 }]} />
    </View>
  )
}

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop }]}
    >

      <View style={styles.top}>
        <Text style={styles.topNome}>Olá, {user?.nome ?? 'MEI'}</Text>
        <Text style={styles.topMes}>{MESES[new Date().getMonth()]}</Text>
      </View>

      <Text style={styles.label}>Resultado do mês</Text>
      <Text style={styles.heroValor}>R$ {fmt(lucro)}</Text>
      <Text style={[styles.heroDetalhe, { color: lucro >= 0 ? Palette.green : Palette.red }]}>
        {lucro >= 0 ? 'Lucro no período' : 'Prejuízo no período'}
      </Text>

      <View style={styles.flow}>
        <View style={styles.bar}>
          {pctEntradas > 0 && (
            <View style={[styles.barSeg, { flex: pctEntradas, backgroundColor: Palette.green }]} />
          )}
          {pctSaidas > 0 && (
            <View style={[styles.barSeg, { flex: pctSaidas, backgroundColor: Palette.red }]} />
          )}
          {movimento === 0 && (
            <View style={[styles.barSeg, { flex: 1, backgroundColor: Palette.hairline }]} />
          )}
        </View>
        <View style={styles.between}>
          <View style={styles.flowCol}>
            <View style={styles.legenda}>
              <View style={[styles.dot, { backgroundColor: Palette.green }]} />
              <Text style={styles.label}>Entradas</Text>
            </View>
            <Text style={styles.flowValor}>R$ {fmt(totalReceitas)}</Text>
            <Text style={styles.flowNota}>{Math.round(pctEntradas)}% do movimento</Text>
          </View>
          <View style={[styles.flowCol, styles.alignEnd]}>
            <View style={styles.legenda}>
              <View style={[styles.dot, { backgroundColor: Palette.red }]} />
              <Text style={styles.label}>Saídas</Text>
            </View>
            <Text style={styles.flowValor}>R$ {fmt(totalDespesas)}</Text>
            <Text style={styles.flowNota}>{Math.round(pctSaidas)}% do movimento</Text>
          </View>
        </View>
      </View>

      <View>
        <View style={[styles.between, styles.alignBaseline]}>
          <Text style={styles.label}>Limite anual MEI</Text>
          <Text style={styles.limitePct}>{percentualLimite.toFixed(1).replace('.', ',')}%</Text>
        </View>
        <View style={styles.track}>
          <View
            style={[
              styles.trackFill,
              { width: `${Math.min(percentualLimite, 100)}%`, backgroundColor: statusCor },
            ]}
          />
        </View>
        <Text style={styles.nota}>
          R$ {fmtInt(projecaoAnual)} de R$ {fmtInt(limiteAnual)} · restam R$ {fmtInt(valorRestante)}
        </Text>
      </View>

      <View style={styles.sec}>
        <View style={[styles.between, styles.alignBaseline]}>
          <Text style={styles.secTitulo}>Insights</Text>
          {!insightsLoading && (
            <Pressable onPress={carregarInsights} hitSlop={8}>
              <Text style={styles.secAcao}>Atualizar</Text>
            </Pressable>
          )}
        </View>
        {insightsLoading ? (
          <View style={styles.insightsCarregando}>
            <ActivityIndicator size="small" color={Palette.muted} />
            <Text style={styles.nota}>Analisando seus lançamentos…</Text>
          </View>
        ) : insightsErro ? (
          <Text style={[styles.nota, styles.vazio]}>Não foi possível gerar os insights agora.</Text>
        ) : insights.length === 0 ? (
          <Text style={[styles.nota, styles.vazio]}>Nenhum insight disponível ainda.</Text>
        ) : (
          insights.map((texto, i) => (
            <View
              key={i}
              style={[styles.insight, i === insights.length - 1 && styles.itemUltimo]}
            >
              <View style={[styles.dot, styles.insightDot]} />
              <Text style={styles.insightTexto}>{texto}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.sec}>
        <Text style={styles.secTitulo}>Últimos lançamentos</Text>
        {(dashboard?.transacoesRecentes ?? []).length === 0 ? (
          <Text style={[styles.nota, styles.vazio]}>Nenhum lançamento ainda.</Text>
        ) : (
          dashboard?.transacoesRecentes.map((t, i, lista) => (
            <View
              key={t.id}
              style={[styles.item, i === lista.length - 1 && styles.itemUltimo]}
            >
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitulo} numberOfLines={1}>{t.descricao}</Text>
                <Text style={styles.itemMeta}>
                  {dataCurta(t.data)} · {t.categoria.nome} · {t.origem}
                </Text>
              </View>
              <Text
                style={[
                  styles.itemValor,
                  { color: t.tipo === 'RECEITA' ? Palette.green : Palette.red },
                ]}
              >
                {t.tipo === 'DESPESA' ? '−' : '+'} {fmt(Number(t.valor))}
              </Text>
            </View>
          ))
        )}
      </View>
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
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.section,
  },
  topNome: {
    color: Palette.text,
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
  topMes: {
    color: Palette.muted,
    fontSize: FontSize.small,
  },
  label: {
    color: Palette.muted,
    fontSize: FontSize.label,
    letterSpacing: LetterSpacing.label,
  },
  heroValor: {
    color: Palette.text,
    fontSize: FontSize.hero,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.hero,
    fontVariant: ['tabular-nums'],
    marginTop: Spacing.sm,
    marginBottom: 6,
  },
  heroDetalhe: {
    fontSize: FontSize.small,
  },
  flow: {
    marginVertical: Spacing.section,
  },
  bar: {
    flexDirection: 'row',
    gap: 3,
    height: 8,
    marginBottom: Spacing.lg,
  },
  barSeg: {
    borderRadius: Radius.bar,
  },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alignBaseline: {
    alignItems: 'baseline',
  },
  flowCol: {
    gap: Spacing.xs,
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  legenda: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: Radius.full,
    marginRight: 7,
  },
  flowValor: {
    color: Palette.text,
    fontSize: FontSize.stat,
    fontVariant: ['tabular-nums'],
  },
  flowNota: {
    color: Palette.faint,
    fontSize: FontSize.label,
  },
  limitePct: {
    color: Palette.text,
    fontSize: FontSize.stat,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 4,
    backgroundColor: Palette.hairline,
    borderRadius: Radius.track,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
  },
  nota: {
    color: Palette.muted,
    fontSize: FontSize.label,
  },
  sec: {
    marginTop: Spacing.xxl,
  },
  secTitulo: {
    color: Palette.muted,
    fontSize: FontSize.label,
    fontWeight: FontWeight.regular,
    marginBottom: Spacing.xs,
  },
  secAcao: {
    color: Palette.faint,
    fontSize: FontSize.label,
  },
  insightsCarregando: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.row,
  },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.row,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
  },
  insightDot: {
    backgroundColor: Palette.amber,
    marginTop: 7,
  },
  insightTexto: {
    flex: 1,
    color: Palette.text,
    fontSize: FontSize.body,
    lineHeight: 20,
  },
  vazio: {
    paddingVertical: Spacing.row,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.row,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
  },
  itemUltimo: {
    borderBottomWidth: 0,
  },
  itemInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  itemTitulo: {
    color: Palette.text,
    fontSize: FontSize.base,
  },
  itemMeta: {
    color: Palette.faint,
    fontSize: FontSize.label,
    marginTop: 3,
  },
  itemValor: {
    fontSize: FontSize.base,
    fontVariant: ['tabular-nums'],
  },
})
