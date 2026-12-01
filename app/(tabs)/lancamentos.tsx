import Feather from '@expo/vector-icons/Feather';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Band, ErroCarga, Fab, LancamentoRow, Segmented, Sign } from '../../components/am';
import CompletarPendenteModal from '../../components/completarPendenteModal';
import LancamentoModal from '../../components/lancamentoModal';
import PendenteItem from '../../components/pendenteItem';
import { Font, FontSize, Radius, Spacing } from '../../constants/theme';
import { useEmpresa } from '../../contexts/empresaContext';
import { createThemedStyles, useColors } from '../../hooks/use-app-theme';
import { usePendentes } from '../../hooks/use-pendentes';
import type { LancamentoPendente } from '../../services/LocalDB';
import { useLancamentosMudaram } from '../../services/eventos';
import { getLancamentos, type LancamentoResponse } from '../../services/lancamentos';
import { sincronizarPendentes } from '../../services/sincronizacao';
import { dataDoLancamento, diaDoLancamento, diaLocal, fmt, MESES } from '../../utils/format';

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

const chaveDia = diaDoLancamento

const nomeDia = (iso: string) => {
  const dia = diaDoLancamento(iso)
  const hoje = new Date()
  const ontem = new Date()
  ontem.setDate(hoje.getDate() - 1)
  if (dia === diaLocal(hoje)) return 'Hoje'
  if (dia === diaLocal(ontem)) return 'Ontem'
  return DIAS_SEMANA[dataDoLancamento(iso).getDay()]
}

const dataDia = (iso: string) => {
  const d = dataDoLancamento(iso)
  const ano = d.getFullYear() !== new Date().getFullYear() ? ` de ${d.getFullYear()}` : ''
  return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3).toLowerCase()}${ano}`
}

type FiltroTipo = 'todos' | 'RECEITA' | 'DESPESA'
type FiltroOrigem = 'todos' | 'PJ' | 'PF'

export default function Lancamentos() {
  const { empresa, categorias } = useEmpresa()
  const [lancamentos, setLancamentos] = useState<LancamentoResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>('todos')
  const [filtroOrigem, setFiltroOrigem] = useState<FiltroOrigem>('todos')
  const [modalAberto, setModalAberto] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [completando, setCompletando] = useState<LancamentoPendente | null>(null)
  const pendentes = usePendentes().filter(p => p.empresaId === null || p.empresaId === empresa?.id)
  const s = useStyles()
  const c = useColors()

  const [erro, setErro] = useState(false)

  const carregarLancamentos = () => {
    if (!empresa) return
    setLoading(true)
    setErro(false)
    getLancamentos(empresa.id)
      .then(res => setLancamentos(res.data))
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregarLancamentos()
  }, [empresa])
  useLancamentosMudaram(carregarLancamentos)

  const qtdPendentesAnterior = useRef(pendentes.length)
  useEffect(() => {
    if (pendentes.length < qtdPendentesAnterior.current) carregarLancamentos()
    qtdPendentesAnterior.current = pendentes.length
  }, [pendentes.length])

  const enviarPendentes = async () => {
    if (!empresa) return
    setEnviando(true)
    try {
      const { enviados } = await sincronizarPendentes(empresa.id)
      const faltando = pendentes.filter(p => p.categoriaId === null).length
      if (enviados === 0) {
        Alert.alert('Não enviado', faltando > 0
          ? 'Toque em Completar e escolha a categoria dos lançamentos feitos offline.'
          : 'Verifique sua conexão e tente novamente.')
      }
    } finally {
      setEnviando(false)
    }
  }

  const aoCompletar = () => {
    setCompletando(null)
    if (empresa) sincronizarPendentes(empresa.id).catch(() => {})
  }

  const filtrados = lancamentos.filter(l => {
    const buscaOk = l.descricao.toLowerCase().includes(busca.toLowerCase())
    const tipoOk = filtroTipo === 'todos' || l.tipo === filtroTipo
    const origemOk = filtroOrigem === 'todos' || l.origem === filtroOrigem
    return buscaOk && tipoOk && origemOk
  })

  const saldoPorDia = filtrados.reduce<Record<string, number>>((acc, l) => {
    const k = chaveDia(l.data)
    acc[k] = (acc[k] ?? 0) + (l.tipo === 'RECEITA' ? 1 : -1) * Number(l.valor)
    return acc
  }, {})

  const cabecalho = (
    <View>
      <View style={s.busca}>
        <Feather name="search" size={18} color={c.muted} />
        <TextInput
          style={s.buscaInput}
          placeholder="Buscar por descrição"
          placeholderTextColor={c.faint}
          value={busca}
          onChangeText={setBusca}
          returnKeyType="search"
          accessibilityLabel="Buscar lançamentos"
        />
      </View>

      <View style={s.filtros}>
        <Segmented<FiltroTipo>
          value={filtroTipo}
          onChange={setFiltroTipo}
          options={[
            { label: 'Todos', value: 'todos' },
            { label: 'Entradas', value: 'RECEITA' },
            { label: 'Saídas', value: 'DESPESA' },
          ]}
        />
        <Segmented<FiltroOrigem>
          value={filtroOrigem === 'todos' ? null : filtroOrigem}
          onChange={v => setFiltroOrigem(atual => (atual === v ? 'todos' : v))}
          options={[
            { label: 'PJ', value: 'PJ', tone: 'azul' },
            { label: 'PF', value: 'PF', tone: 'lilas' },
          ]}
        />
      </View>

      {pendentes.length > 0 && (
        <View style={s.pendentes}>
          <View style={s.pendentesTopo}>
            <View style={s.pendentesQtd}>
              <Feather name="upload-cloud" size={18} color={c.text} />
              <Text style={s.pendentesTexto}>{pendentes.length} aguardando envio</Text>
            </View>
            <Pressable onPress={enviarPendentes} disabled={enviando} hitSlop={10} accessibilityRole="button">
              <Text style={s.pendentesAcao}>{enviando ? 'Enviando…' : 'Enviar agora'}</Text>
            </Pressable>
          </View>
          {pendentes.map(p => <PendenteItem key={p.id} item={p} onCompletar={() => setCompletando(p)} />)}
        </View>
      )}

      {/* Na falha, os pendentes acima continuam visíveis; só a lista do servidor é substituída pelo aviso */}
      {erro && !loading ? (
        <ErroCarga
          onTentar={carregarLancamentos}
          mensagem="Não foi possível carregar seus lançamentos. Verifique sua conexão."
        />
      ) : (
        <Text style={s.contagem}>
          {loading ? 'Carregando…' : `${filtrados.length} lançamento${filtrados.length !== 1 ? 's' : ''}`}
        </Text>
      )}
    </View>
  )

  return (
    <View style={s.screen}>
      <Band title="Lançamentos" right={empresa?.nome} />

      <FlatList
        data={filtrados}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={cabecalho}
        contentContainerStyle={s.lista}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={!loading && !erro ? <Text style={s.vazio}>Nenhum lançamento com esses filtros.</Text> : undefined}
        renderItem={({ item, index }) => {
          const k = chaveDia(item.data)
          const novoDia = index === 0 || chaveDia(filtrados[index - 1].data) !== k
          const proximo = filtrados[index + 1]
          const ultimoDoDia = !proximo || chaveDia(proximo.data) !== k
          const saldo = saldoPorDia[k] ?? 0
          return (
            <View>
              {novoDia && (
                <View style={s.dia}>
                  <Text style={s.diaTexto}>
                    <Sign>{nomeDia(item.data)}</Sign> · {dataDia(item.data)}
                  </Text>
                  <Text style={s.diaTexto}>{saldo >= 0 ? '+' : '−'} {fmt(Math.abs(saldo))}</Text>
                </View>
              )}
              <LancamentoRow
                descricao={item.descricao}
                meta={item.categoria.nome}
                origem={item.origem}
                tipo={item.tipo}
                valor={Number(item.valor)}
                ultimo={ultimoDoDia}
              />
            </View>
          )
        }}
      />

      <Fab label="Lançar" onPress={() => setModalAberto(true)} />

      <CompletarPendenteModal
        item={completando}
        categorias={categorias}
        onClose={() => setCompletando(null)}
        onCompletado={aoCompletar}
      />

      <LancamentoModal
        visible={modalAberto}
        onClose={() => setModalAberto(false)}
        onSucesso={carregarLancamentos}
      />
    </View>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  lista: { paddingBottom: 96 },

  busca: {
    flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, marginHorizontal: Spacing.screenX, marginTop: 14,
    paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.rule, borderRadius: Radius.input,
  },
  buscaInput: { flex: 1, height: '100%', fontFamily: Font.regular, fontSize: FontSize.base, color: c.text },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, paddingHorizontal: Spacing.screenX, paddingTop: 12 },

  pendentes: {
    marginHorizontal: Spacing.screenX, marginTop: Spacing.lg, borderWidth: 1, borderColor: c.amarelaLine,
    backgroundColor: c.amarelaSoft, borderRadius: Radius.input, overflow: 'hidden',
  },
  pendentesTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10 },
  pendentesQtd: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  pendentesTexto: { fontFamily: Font.bold, fontSize: FontSize.small, color: c.text },
  pendentesAcao: { fontFamily: Font.bold, fontSize: FontSize.small, color: c.text, textDecorationLine: 'underline' },

  contagem: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, paddingHorizontal: Spacing.screenX, paddingTop: Spacing.lg },
  vazio: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted, textAlign: 'center', paddingVertical: 48 },

  dia: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: Spacing.screenX, paddingTop: 22, paddingBottom: 4 },
  diaTexto: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, fontVariant: ['tabular-nums'] },
}))
