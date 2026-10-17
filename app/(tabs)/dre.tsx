import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontSize, FontWeight, LetterSpacing, Palette, Radius, Spacing } from '../../constants/theme';
import { useEmpresa } from '../../contexts/empresaContext';
import { getDRE, type DREResponse } from '../../services/dre';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function DRESkeleton({ paddingTop }: { paddingTop: number }) {
  return (
    <View style={[styles.screen, styles.content, { paddingTop }]}>
      <View style={[styles.skeleton, { width: 60, height: 22, marginBottom: Spacing.xl }]} />
      <View style={[styles.skeleton, { height: 16, marginBottom: 26 }]} />
      <View style={[styles.skeleton, { width: 110, height: 12, marginBottom: Spacing.sm }]} />
      <View style={[styles.skeleton, { width: 200, height: 34, marginBottom: 28 }]} />
      {[1, 2, 3, 4].map(i => (
        <View key={i} style={[styles.skeleton, { height: 14, marginBottom: Spacing.lg }]} />
      ))}
    </View>
  )
}

export default function DRE() {
  const { empresa } = useEmpresa()
  const [dre, setDre] = useState<DREResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [mesIdx, setMesIdx] = useState(new Date().getMonth())
  const [ano, setAno] = useState(new Date().getFullYear())
  const insets = useSafeAreaInsets()

  useEffect(() => {
    if (!empresa) return
    setLoading(true)
    getDRE(mesIdx + 1, ano)
      .then(setDre)
      .finally(() => setLoading(false))
  }, [empresa, mesIdx, ano])

  const mesAnterior = () => {
    if (mesIdx === 0) { setMesIdx(11); setAno(a => a - 1) }
    else setMesIdx(m => m - 1)
  }

  const proximoMes = () => {
    if (mesIdx === 11) { setMesIdx(0); setAno(a => a + 1) }
    else setMesIdx(m => m + 1)
  }

  const paddingTop = insets.top + Spacing.screenTop

  if (loading) return <DRESkeleton paddingTop={paddingTop} />

  const resultadoMes = dre?.resultadoMes ?? 0
  const isPositivo = resultadoMes >= 0
  const totalReceitas = dre?.receitas.total ?? 0
  const totalDespesas = dre?.despesas.total ?? 0
  const variacao = dre?.comparacaoMesAnterior.variacaoPercentual ?? 0
  const margem = totalReceitas > 0 ? Math.round((resultadoMes / totalReceitas) * 100) : null
  const corResultado = isPositivo ? Palette.green : Palette.red

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop }]}>
      <Text style={styles.titulo}>DRE</Text>

      <View style={styles.mes}>
        <TouchableOpacity onPress={mesAnterior} hitSlop={12}>
          <Text style={styles.mesSeta}>←</Text>
        </TouchableOpacity>
        <Text style={styles.mesNome}>{meses[mesIdx]} {ano}</Text>
        <TouchableOpacity onPress={proximoMes} hitSlop={12}>
          <Text style={styles.mesSeta}>→</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Resultado do mês</Text>
      <Text style={styles.resultado}>R$ {fmt(resultadoMes)}</Text>
      <Text style={[styles.resultadoDetalhe, { color: corResultado }]}>
        {isPositivo ? 'Lucro líquido' : 'Prejuízo líquido'}
        {margem !== null ? ` · margem de ${margem}%` : ''}
      </Text>

      <Text style={[styles.label, styles.grupo]}>Receitas</Text>
      {(dre?.receitas.categorias ?? []).length === 0 ? (
        <Text style={[styles.linha, styles.vazio]}>Nenhuma receita neste mês.</Text>
      ) : (
        dre?.receitas.categorias.map(c => (
          <View key={c.categoriaId} style={styles.linha}>
            <Text style={styles.linhaTexto}>{c.categoria}</Text>
            <Text style={styles.linhaValor}>{fmt(c.total)}</Text>
          </View>
        ))
      )}
      <View style={[styles.linha, styles.total]}>
        <Text style={[styles.totalTexto, { color: Palette.green }]}>Total</Text>
        <Text style={[styles.totalTexto, styles.num, { color: Palette.green }]}>{fmt(totalReceitas)}</Text>
      </View>

      <Text style={[styles.label, styles.grupo, styles.grupoEspaco]}>Despesas</Text>
      {(dre?.despesas.categorias ?? []).length === 0 ? (
        <Text style={[styles.linha, styles.vazio]}>Nenhuma despesa neste mês.</Text>
      ) : (
        dre?.despesas.categorias.map(c => (
          <View key={c.categoriaId} style={styles.linha}>
            <Text style={styles.linhaTexto}>{c.categoria}</Text>
            <Text style={styles.linhaValor}>{fmt(c.total)}</Text>
          </View>
        ))
      )}
      <View style={[styles.linha, styles.total]}>
        <Text style={[styles.totalTexto, { color: Palette.red }]}>Total</Text>
        <Text style={[styles.totalTexto, styles.num, { color: Palette.red }]}>{fmt(totalDespesas)}</Text>
      </View>

      {(dre?.percentualDespesas ?? []).length > 0 && (
        <>
          <Text style={[styles.label, styles.grupoEspaco, { marginBottom: Spacing.xs }]}>
            Despesas por categoria
          </Text>
          {dre?.percentualDespesas.map(p => (
            <View key={p.categoria}>
              <View style={styles.track}>
                <View style={[styles.trackFill, { width: `${Math.min(p.percentual, 100)}%` }]} />
              </View>
              <Text style={styles.nota}>{p.categoria} · {Math.round(p.percentual)}%</Text>
            </View>
          ))}
        </>
      )}

      <Text style={[styles.label, styles.grupo, styles.grupoEspaco]}>Vs. mês anterior</Text>
      <View style={styles.linha}>
        <Text style={styles.linhaTexto}>{meses[mesIdx === 0 ? 11 : mesIdx - 1]}</Text>
        <Text style={styles.linhaValor}>R$ {fmt(dre?.comparacaoMesAnterior.mesAnterior ?? 0)}</Text>
      </View>
      <View style={[styles.linha, { borderBottomWidth: 0 }]}>
        <Text style={styles.linhaTexto}>Variação</Text>
        <Text style={[styles.linhaValor, { color: variacao >= 0 ? Palette.green : Palette.red }]}>
          {variacao >= 0 ? '↑' : '↓'} {Math.abs(variacao).toFixed(0)}%
        </Text>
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
  titulo: {
    color: Palette.text,
    fontSize: FontSize.title,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xl,
  },
  mes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 26,
  },
  mesSeta: {
    color: Palette.muted,
    fontSize: FontSize.body,
  },
  mesNome: {
    color: Palette.text,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
  },
  label: {
    color: Palette.muted,
    fontSize: FontSize.label,
    letterSpacing: LetterSpacing.label,
  },
  resultado: {
    color: Palette.text,
    fontSize: FontSize.display,
    fontWeight: FontWeight.medium,
    fontVariant: ['tabular-nums'],
    marginTop: 6,
    marginBottom: Spacing.xs,
  },
  resultadoDetalhe: {
    fontSize: FontSize.small,
    marginBottom: 28,
  },
  grupo: {
    marginBottom: Spacing.xs,
  },
  grupoEspaco: {
    marginTop: 26,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
  },
  linhaTexto: {
    color: Palette.text,
    fontSize: FontSize.body,
  },
  linhaValor: {
    color: Palette.text,
    fontSize: FontSize.body,
    fontVariant: ['tabular-nums'],
  },
  vazio: {
    color: Palette.muted,
    fontSize: FontSize.body,
  },
  total: {
    borderBottomWidth: 0,
    paddingTop: Spacing.row,
  },
  totalTexto: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.medium,
  },
  num: {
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
    backgroundColor: Palette.red,
    opacity: 0.7,
  },
  nota: {
    color: Palette.muted,
    fontSize: FontSize.label,
  },
})
