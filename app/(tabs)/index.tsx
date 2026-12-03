import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import {
  Band,
  ErroCarga,
  LancamentoRow,
  Money,
  SectionHeader,
  Sign,
  Skeleton,
  StateChip,
  Station,
  type Tone,
} from '../../components/am';
import AssinaturaAviso from '../../components/assinaturaAviso';
import PendentesAviso from '../../components/pendentesAviso';
import { Font, FontSize, LIMITE_MEI, Spacing } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpresa } from '../../contexts/empresaContext';
import { createThemedStyles, useColors } from '../../hooks/use-app-theme';
import { getDas, type DasResumo } from '../../services/das';
import { useDasMudou, useLancamentosMudaram } from '../../services/eventos';
import { getDashboard, type DashboardResponse } from '../../services/dashboard';
import { getInsightsIA } from '../../services/insights';
import { brl, competenciaPorExtenso, dataCurta, dataPura, fmt, fmtInt, fmtPct, MESES, prazoDas } from '../../utils/format';

const TONS_INSIGHT: Tone[] = ['azul', 'verde', 'amarela', 'lilas']

export default function Dashboard() {
  const { user } = useAuth()
  const { empresa } = useEmpresa()
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [insights, setInsights] = useState<string[]>([])
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [insightsErro, setInsightsErro] = useState(false)
  const s = useStyles()
  const c = useColors()

  const [erro, setErro] = useState(false)

  const carregarDashboard = () => {
    if (!empresa) return
    setLoading(true)
    setErro(false)
    getDashboard(empresa.id)
      .then(setDashboard)
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }

  useEffect(carregarDashboard, [empresa])
  useLancamentosMudaram(carregarDashboard)

  // Próximo DAS vem da API do DAS; se ela falhar, o card usa o DAS estimado do dashboard
  const [das, setDas] = useState<DasResumo | null>(null)
  const carregarDas = () => {
    if (!empresa) return
    getDas(empresa.id)
      .then(setDas)
      .catch(() => setDas(null))
  }
  useEffect(carregarDas, [empresa])
  useLancamentosMudaram(carregarDas)
  useDasMudou(carregarDas)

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

  const mesAtual = MESES[new Date().getMonth()]
  const tituloBand = empresa?.nome ?? (user?.nome ? `Olá, ${user.nome}` : '')

  if (loading) {
    return (
      <View style={s.screen}>
        <Band title={mesAtual} right={tituloBand} />
        <View style={s.hero}>
          <Skeleton w={110} h={12} />
          <Skeleton w={240} h={64} style={{ marginTop: Spacing.md }} />
          <Skeleton w={200} h={14} style={{ marginTop: Spacing.md }} />
        </View>
        <View style={[s.limite, { gap: Spacing.md }]}>
          <Skeleton w={140} h={14} />
          <Skeleton h={14} />
          <Skeleton w={220} h={12} />
        </View>
      </View>
    )
  }

  if (erro || !dashboard) {
    return (
      <View style={s.screen}>
        <Band title={mesAtual} right={tituloBand} />
        <AssinaturaAviso />
        <PendentesAviso />
        <ErroCarga onTentar={carregarDashboard} />
      </View>
    )
  }

  const totalReceitas = dashboard?.totalReceitas ?? 0
  const totalDespesas = dashboard?.totalDespesas ?? 0
  const lucro = dashboard?.lucro ?? 0

  const faturadoAno = (dashboard?.faturamentoMensal ?? []).reduce((soma, m) => soma + Number(m.total || 0), 0)
  const projecaoAnual = dashboard?.projecaoFaturamento.projecaoAnual ?? 0
  const pctFaturado = (faturadoAno / LIMITE_MEI) * 100
  const pctProjecao = (projecaoAnual / LIMITE_MEI) * 100
  const restante = Math.max(LIMITE_MEI - faturadoAno, 0)

  const estadoLimite: { tone: Tone; label: string } =
    pctProjecao >= 100 ? { tone: 'vermelha', label: 'Vai estourar' }
      : pctProjecao >= 80 || pctFaturado >= 80 ? { tone: 'amarela', label: 'Atenção' }
        : { tone: 'verde', label: 'Tranquilo' }

  const recentes = dashboard?.transacoesRecentes ?? []

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Band title={mesAtual} right={tituloBand} />
      <AssinaturaAviso />
      <PendentesAviso />

      <View style={s.hero}>
        <Text style={s.lbl}>{lucro >= 0 ? 'Sobrou no mês' : 'Faltou no mês'}</Text>
        <Money valor={lucro} color={lucro < 0 ? c.vermelhaTxt : undefined} />
        <View style={s.flow}>
          <Text style={s.flowItem}><Text style={{ color: c.verde }}>● </Text>Entrou {fmt(totalReceitas)}</Text>
          <Text style={s.flowItem}><Text style={{ color: c.despesa }}>● </Text>Saiu {fmt(totalDespesas)}</Text>
        </View>
      </View>

      <View style={s.limite}>
        <View style={s.limiteTopo}>
          <Sign>Limite anual MEI</Sign>
          <Text style={s.pct}>
            {fmtPct(pctFaturado)}<Text style={s.pctSimbolo}>%</Text>
          </Text>
        </View>

        <View
          style={s.track}
          accessibilityRole="progressbar"
          accessibilityLabel="Faturamento no ano em relação ao limite MEI"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(pctFaturado) }}
        >
          {pctProjecao > pctFaturado && (
            <View style={[s.trackFill, { width: `${Math.min(pctProjecao, 100)}%`, backgroundColor: c.muted, opacity: 0.35 }]} />
          )}
          <View style={[s.trackFill, { width: `${Math.min(pctFaturado, 100)}%`, backgroundColor: c.text2 }]} />
          <View style={s.marco80} />
        </View>
        <View style={s.marcas}>
          <Text style={s.marca}>R$ 0</Text>
          <Text style={s.marca}>R$ 40,5 mil</Text>
          <Text style={s.marca}>R$ 81 mil</Text>
        </View>

        <View style={s.limiteRodape}>
          <Text style={s.limiteTexto}>
            <Text style={s.forte}>R$ {fmtInt(faturadoAno)}</Text> de R$ {fmtInt(LIMITE_MEI)}
          </Text>
          <Text style={s.limiteTexto}>
            restam <Text style={s.forte}>R$ {fmtInt(restante)}</Text>
          </Text>
        </View>

        {projecaoAnual > 0 && (
          <View style={s.projecao}>
            <StateChip tone={estadoLimite.tone} label={estadoLimite.label} />
            <Text style={s.projecaoTexto}>
              No ritmo atual você fecha o ano em <Text style={s.forte}>R$ {fmtInt(projecaoAnual)}</Text> ({Math.round(pctProjecao)}%).
            </Text>
          </View>
        )}
      </View>

      <CardDas das={das} dasEstimado={dashboard.dasEstimado?.dasEstimado ?? null} />

      <View style={s.sec}>
        <SectionHeader
          title="Boletim do mês"
          action={insightsLoading ? undefined : 'Atualizar'}
          onAction={carregarInsights}
        />
        {insightsLoading ? (
          <View style={s.carregando}>
            <ActivityIndicator size="small" color={c.muted} />
            <Text style={s.nota}>Analisando seus lançamentos…</Text>
          </View>
        ) : insightsErro ? (
          <Text style={s.vazio}>Não foi possível gerar o boletim agora.</Text>
        ) : insights.length === 0 ? (
          <Text style={s.vazio}>Nenhum insight disponível ainda.</Text>
        ) : (
          <>
            {insights.map((texto, i) => (
              <View key={i} style={[s.insight, i === insights.length - 1 && s.semBorda]}>
                <View style={{ marginTop: 3 }}>
                  <Station tone={TONS_INSIGHT[i % TONS_INSIGHT.length]} size={12} />
                </View>
                <Text style={s.insightTexto}>{texto}</Text>
              </View>
            ))}
            <Text style={s.fonte}>Gerado por IA a partir dos seus lançamentos.</Text>
          </>
        )}
      </View>

      <View style={s.sec}>
        <SectionHeader
          title="Últimos lançamentos"
          action="Ver todos"
          onAction={() => router.navigate('/lancamentos')}
        />
        {recentes.length === 0 ? (
          <Text style={s.vazio}>Nenhum lançamento ainda.</Text>
        ) : (
          recentes.map((t, i) => (
            <LancamentoRow
              key={t.id}
              descricao={t.descricao}
              meta={`${dataCurta(t.data)} · ${t.categoria.nome}`}
              origem={t.origem}
              tipo={t.tipo}
              valor={Number(t.valor)}
              ultimo={i === recentes.length - 1}
            />
          ))
        )}
      </View>
    </ScrollView>
  )
}

function CardDas({ das, dasEstimado }: { das: DasResumo | null; dasEstimado: number | null }) {
  const s = useStyles()
  const c = useColors()
  const proximo = das?.proximo ?? null
  const atrasados = das?.atrasados ?? 0

  let titulo: string
  let detalhe: string
  let valor: number | null
  let chip: { tone: Tone; label: string } | null = null

  if (!das) {
    // Fallback: a rota do DAS ainda carregando ou fora do ar
    titulo = 'DAS do mês'
    detalhe = 'Valor estimado. Toque para ver vencimento e gerar a guia.'
    valor = dasEstimado
  } else if (proximo) {
    titulo = `DAS de ${competenciaPorExtenso(proximo.competencia, false)}`
    detalhe = `Vence em ${dataPura(proximo.vencimento)}${proximo.diasParaVencimento !== null ? ` · ${prazoDas(proximo.diasParaVencimento)}` : ''}`
    valor = proximo.valorEstimado
    chip = { tone: 'azul', label: 'Em aberto' }
  } else {
    titulo = 'DAS em dia'
    detalhe = 'Nenhum DAS em aberto agora.'
    valor = null
    chip = { tone: 'verde', label: 'Pago' }
  }
  if (atrasados > 0) chip = { tone: 'vermelha', label: atrasados === 1 ? '1 em atraso' : `${atrasados} em atraso` }

  return (
    <Pressable
      onPress={() => router.push('/das')}
      accessibilityRole="button"
      accessibilityLabel={`Próximo DAS. ${titulo}. ${detalhe}`}
      android_ripple={{ color: c.track }}
      style={s.das}
    >
      <View style={s.dasTopo}>
        <Sign>Próximo DAS</Sign>
        {chip ? <StateChip tone={chip.tone} label={chip.label} /> : null}
      </View>
      <View style={s.dasCorpo}>
        <View style={{ flex: 1 }}>
          <Text style={s.dasTitulo}>{titulo}</Text>
          <Text style={s.dasDetalhe}>{detalhe}</Text>
        </View>
        {valor !== null && (
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={s.dasValor}>{brl(valor)}</Text>
            <Text style={s.dasEstimado}>estimado</Text>
          </View>
        )}
        <Feather name="chevron-right" size={18} color={c.faint} />
      </View>
    </Pressable>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: Spacing.xxl },

  hero: { paddingHorizontal: Spacing.screenX, paddingTop: 22 },
  lbl: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, marginBottom: 2 },
  flow: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 10 },
  flowItem: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.text2, fontVariant: ['tabular-nums'] },

  limite: {
    marginTop: 24, backgroundColor: c.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.rule,
    paddingHorizontal: Spacing.screenX, paddingVertical: 16,
  },
  limiteTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 },
  pct: { fontFamily: Font.display, fontSize: FontSize.stat, lineHeight: 36, color: c.text, fontVariant: ['tabular-nums'] },
  pctSimbolo: { fontSize: 18 },
  track: { height: 8, borderRadius: 4, backgroundColor: c.track },
  trackFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 4 },
  marco80: { position: 'absolute', left: '80%', top: -4, bottom: -4, width: 1, backgroundColor: c.acento },
  marcas: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  marca: { fontFamily: Font.regular, fontSize: FontSize.caption, color: c.faint },
  limiteRodape: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 12 },
  limiteTexto: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.text2, fontVariant: ['tabular-nums'] },
  forte: { fontFamily: Font.bold, color: c.text },
  projecao: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: c.rule,
  },
  projecaoTexto: { flex: 1, fontFamily: Font.regular, fontSize: FontSize.small, lineHeight: 18, color: c.text2 },

  das: {
    marginTop: Spacing.lg, backgroundColor: c.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.rule,
    paddingHorizontal: Spacing.screenX, paddingVertical: 14,
  },
  dasTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  dasCorpo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  dasTitulo: { fontFamily: Font.bold, fontSize: FontSize.base, color: c.text },
  dasDetalhe: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.text2, marginTop: 2, fontVariant: ['tabular-nums'] },
  dasValor: { fontFamily: Font.display, fontSize: FontSize.xl, color: c.text, fontVariant: ['tabular-nums'] },
  dasEstimado: { fontFamily: Font.regular, fontSize: FontSize.caption, color: c.muted },

  sec: { marginTop: Spacing.section },
  carregando: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.screenX, paddingVertical: Spacing.row },
  nota: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted },
  vazio: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted, paddingHorizontal: Spacing.screenX, paddingVertical: Spacing.row },
  insight: {
    flexDirection: 'row', gap: 12, marginHorizontal: Spacing.screenX, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  semBorda: { borderBottomWidth: 0 },
  insightTexto: { flex: 1, fontFamily: Font.regular, fontSize: FontSize.body, lineHeight: 20, color: c.text2 },
  fonte: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.faint, paddingHorizontal: Spacing.screenX, marginTop: 4 },
}))
