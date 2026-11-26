import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Band, ErroCarga, Money, Sign, Skeleton } from '../../components/am';
import { Font, FontSize, Spacing } from '../../constants/theme';
import { useEmpresa } from '../../contexts/empresaContext';
import { createThemedStyles, useColors } from '../../hooks/use-app-theme';
import { useLancamentosMudaram } from '../../services/eventos';
import { getDRE, type DREResponse } from '../../services/dre';
import { fmt, MESES } from '../../utils/format';

export default function DRE() {
  const { empresa } = useEmpresa()
  const [dre, setDre] = useState<DREResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [mesIdx, setMesIdx] = useState(new Date().getMonth())
  const [ano, setAno] = useState(new Date().getFullYear())
  const s = useStyles()
  const c = useColors()

  const [erro, setErro] = useState(false)

  const carregarDRE = () => {
    if (!empresa) return
    setLoading(true)
    setErro(false)
    getDRE(mesIdx + 1, ano, empresa.id)
      .then(setDre)
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }

  useEffect(carregarDRE, [empresa, mesIdx, ano])
  useLancamentosMudaram(carregarDRE)

  const mesAnterior = () => {
    if (mesIdx === 0) { setMesIdx(11); setAno(a => a - 1) }
    else setMesIdx(m => m - 1)
  }

  const proximoMes = () => {
    if (mesIdx === 11) { setMesIdx(0); setAno(a => a + 1) }
    else setMesIdx(m => m + 1)
  }

  const hoje = new Date()
  const ehMesAtual = mesIdx === hoje.getMonth() && ano === hoje.getFullYear()

  const navegacao = (
    <View style={s.mesNav}>
      <Pressable onPress={mesAnterior} style={s.mesBtn} accessibilityLabel="Mês anterior" hitSlop={4}>
        <Feather name="chevron-left" size={22} color={c.text} />
      </Pressable>
      <Text style={s.mesNome}>{MESES[mesIdx]} {ano}</Text>
      <Pressable
        onPress={proximoMes}
        disabled={ehMesAtual}
        style={s.mesBtn}
        accessibilityLabel="Próximo mês"
        hitSlop={4}
      >
        <Feather name="chevron-right" size={22} color={ehMesAtual ? c.ruleStrong : c.text} />
      </Pressable>
    </View>
  )

  if (loading) {
    return (
      <View style={s.screen}>
        <Band title="DRE" right={empresa?.nome} />
        {navegacao}
        <View style={s.hero}>
          <Skeleton w={120} h={12} />
          <Skeleton w={230} h={64} style={{ marginTop: Spacing.md }} />
        </View>
        <View style={{ paddingHorizontal: Spacing.screenX, gap: Spacing.lg, marginTop: Spacing.xl }}>
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} h={14} />)}
        </View>
      </View>
    )
  }

  if (erro || !dre) {
    return (
      <View style={s.screen}>
        <Band title="DRE" right={empresa?.nome} />
        {navegacao}
        <ErroCarga onTentar={carregarDRE} />
      </View>
    )
  }

  const resultadoMes = dre?.resultadoMes ?? 0
  const positivo = resultadoMes >= 0
  const totalReceitas = dre?.receitas.total ?? 0
  const totalDespesas = dre?.despesas.total ?? 0
  const variacao = dre?.comparacaoMesAnterior.variacaoPercentual ?? 0
  const resultadoAnterior = dre?.comparacaoMesAnterior.mesAnterior ?? 0
  const margem = totalReceitas > 0 ? Math.round((resultadoMes / totalReceitas) * 100) : null
  const nomeAnterior = MESES[mesIdx === 0 ? 11 : mesIdx - 1]
  const maiorComparacao = Math.max(Math.abs(resultadoMes), Math.abs(resultadoAnterior), 1)

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Band title="DRE" right={empresa?.nome} />
      {navegacao}

      <View style={s.hero}>
        <Text style={s.lbl}>Resultado do mês</Text>
        <Money valor={resultadoMes} color={positivo ? undefined : c.vermelhaTxt} />
        <View style={s.heroSub}>
          <Text style={[s.heroSubForte, { color: positivo ? c.verdeTxt : c.vermelhaTxt }]}>
            {positivo ? 'Lucro' : 'Prejuízo'}{margem !== null ? ` · margem de ${margem}%` : ''}
          </Text>
          {resultadoAnterior !== 0 && (
            <Text style={s.heroSubTexto}>
              {variacao >= 0 ? '+' : '−'}{Math.abs(variacao).toFixed(0)}% vs. {nomeAnterior.toLowerCase()}
            </Text>
          )}
        </View>
      </View>

      <View style={s.grupo}>
        <Sign style={[s.grupoTitulo, { color: c.verdeTxt }]}>Receitas</Sign>
        {(dre?.receitas.categorias ?? []).length === 0 ? (
          <Text style={s.vazio}>Nenhuma receita neste mês.</Text>
        ) : (
          dre?.receitas.categorias.map(cat => (
            <View key={cat.categoriaId} style={s.linha}>
              <Text style={s.linhaTexto}>{cat.categoria}</Text>
              <Text style={s.linhaValor}>{fmt(cat.total)}</Text>
            </View>
          ))
        )}
        <View style={[s.linha, s.total]}>
          <Text style={s.totalTexto}>Total de receitas</Text>
          <Text style={[s.totalTexto, s.num, { color: c.verdeTxt }]}>{fmt(totalReceitas)}</Text>
        </View>
      </View>

      <View style={s.grupo}>
        <Sign style={[s.grupoTitulo, { color: c.vermelhaTxt }]}>Despesas</Sign>
        {(dre?.despesas.categorias ?? []).length === 0 ? (
          <Text style={s.vazio}>Nenhuma despesa neste mês.</Text>
        ) : (
          dre?.despesas.categorias.map(cat => (
            <View key={cat.categoriaId} style={s.linha}>
              <Text style={s.linhaTexto}>{cat.categoria}</Text>
              <Text style={s.linhaValor}>{fmt(cat.total)}</Text>
            </View>
          ))
        )}
        <View style={[s.linha, s.total]}>
          <Text style={s.totalTexto}>Total de despesas</Text>
          <Text style={[s.totalTexto, s.num, { color: c.vermelhaTxt }]}>{fmt(totalDespesas)}</Text>
        </View>
      </View>

      {(dre?.percentualDespesas ?? []).length > 0 && (
        <View style={s.grupo}>
          <Sign style={s.grupoTitulo}>Para onde foi o dinheiro</Sign>
          {dre?.percentualDespesas.map(p => (
            <View key={p.categoria} style={s.barra}>
              <Text style={s.barraNome} numberOfLines={1}>{p.categoria}</Text>
              <View style={s.barraTrack}>
                <View style={[s.barraFill, { width: `${Math.min(p.percentual, 100)}%` }]} />
              </View>
              <Text style={s.barraPct}>{Math.round(p.percentual)}%</Text>
            </View>
          ))}
        </View>
      )}

      <View style={s.grupo}>
        <Sign style={s.grupoTitulo}>Comparação com {nomeAnterior.toLowerCase()}</Sign>
        {[
          { nome: nomeAnterior, valor: resultadoAnterior, atual: false },
          { nome: MESES[mesIdx], valor: resultadoMes, atual: true },
        ].map(m => (
          <View key={m.nome} style={s.comp}>
            <Text style={[s.compNome, m.atual && s.compAtual]}>{m.nome.slice(0, 3)}</Text>
            <View style={s.compTrack}>
              <View
                style={[
                  s.compFill,
                  {
                    width: `${(Math.abs(m.valor) / maiorComparacao) * 100}%`,
                    backgroundColor: m.valor < 0 ? c.vermelha : m.atual ? c.azul : c.ruleStrong,
                  },
                ]}
              />
            </View>
            <Text style={[s.compValor, m.atual && s.compAtual]}>{m.valor < 0 ? '−' : ''}{fmt(Math.abs(m.valor))}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: Spacing.xxl },

  mesNav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.sm,
    paddingVertical: 4, backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  mesBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  mesNome: { fontFamily: Font.bold, fontSize: FontSize.xl, color: c.text },

  hero: { paddingHorizontal: Spacing.screenX, paddingTop: 22 },
  lbl: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, marginBottom: 2 },
  heroSub: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 },
  heroSubForte: { fontFamily: Font.bold, fontSize: FontSize.body },
  heroSubTexto: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.text2 },

  grupo: { marginTop: Spacing.section },
  grupoTitulo: { paddingHorizontal: Spacing.screenX, marginBottom: Spacing.xs },
  linha: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 46,
    marginHorizontal: Spacing.screenX, borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  linhaTexto: { fontFamily: Font.regular, fontSize: FontSize.base, color: c.text, flex: 1 },
  linhaValor: { fontFamily: Font.regular, fontSize: FontSize.base, color: c.text, fontVariant: ['tabular-nums'] },
  total: { borderBottomWidth: 0, borderTopWidth: 2, borderTopColor: c.text, marginTop: -1 },
  totalTexto: { fontFamily: Font.bold, fontSize: FontSize.base, color: c.text },
  num: { fontVariant: ['tabular-nums'] },
  vazio: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted, paddingHorizontal: Spacing.screenX, paddingVertical: 12 },

  barra: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 32, paddingHorizontal: Spacing.screenX },
  barraNome: { width: 100, fontFamily: Font.regular, fontSize: FontSize.small, color: c.text2 },
  barraTrack: { flex: 1, height: 10, borderRadius: 2, backgroundColor: c.track, overflow: 'hidden' },
  barraFill: { height: '100%', borderRadius: 2, backgroundColor: c.vermelha },
  barraPct: { width: 40, textAlign: 'right', fontFamily: Font.bold, fontSize: FontSize.small, color: c.text, fontVariant: ['tabular-nums'] },

  comp: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 36, paddingHorizontal: Spacing.screenX },
  compNome: { width: 36, fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted },
  compTrack: { flex: 1, height: 14, borderRadius: 3, backgroundColor: c.track, overflow: 'hidden' },
  compFill: { height: '100%', borderRadius: 3 },
  compValor: { minWidth: 84, textAlign: 'right', fontFamily: Font.regular, fontSize: FontSize.small, color: c.text2, fontVariant: ['tabular-nums'] },
  compAtual: { fontFamily: Font.bold, color: c.text },
}))
