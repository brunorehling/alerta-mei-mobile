import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LancamentoModal from '../../components/lancamentoModal';
import PendenteItem from '../../components/pendenteItem';
import { FontSize, FontWeight, LetterSpacing, Palette, Radius, Spacing } from '../../constants/theme';
import { useEmpresa } from '../../contexts/empresaContext';
import { usePendentes } from '../../hooks/use-pendentes';
import { getLancamentos, type LancamentoResponse } from '../../services/lancamentos';
import { sincronizarPendentes } from '../../services/sincronizacao';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

const chaveDia = (iso: string) => new Date(iso).toDateString()

const tituloDia = (iso: string) => {
  const d = new Date(iso)
  const ano = d.getFullYear() !== new Date().getFullYear() ? ` de ${d.getFullYear()}` : ''
  return `${d.getDate()} de ${MESES[d.getMonth()]}${ano}`
}

export default function Lancamentos() {
  const { empresa } = useEmpresa()
  const [lancamentos, setLancamentos] = useState<LancamentoResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'RECEITA' | 'DESPESA'>('todos')
  const [filtroOrigem, setFiltroOrigem] = useState<'todos' | 'PJ' | 'PF'>('todos')
  const [modalAberto, setModalAberto] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const pendentes = usePendentes().filter(p => p.empresaId === null || p.empresaId === empresa?.id)
  const insets = useSafeAreaInsets()

  const carregarLancamentos = () => {
    console.log('empresa no lancamentos:', empresa)
    if (!empresa) return
    setLoading(true)
    getLancamentos(empresa.id)
      .then(res => setLancamentos(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregarLancamentos()
  }, [empresa])

  // Quando pendentes são sincronizados, recarrega a lista do servidor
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
      if (enviados === 0) Alert.alert('Não enviado', 'Verifique sua conexão e tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  const filtrados = lancamentos.filter(l => {
    const buscaOk = l.descricao.toLowerCase().includes(busca.toLowerCase())
    const tipoOk = filtroTipo === 'todos' || l.tipo === filtroTipo
    const origemOk = filtroOrigem === 'todos' || l.origem === filtroOrigem
    return buscaOk && tipoOk && origemOk
  })

  const chips = [
    { label: 'Todos', value: 'todos', group: 'tipo' },
    { label: 'Entradas', value: 'RECEITA', group: 'tipo' },
    { label: 'Saídas', value: 'DESPESA', group: 'tipo' },
    { label: 'PJ', value: 'PJ', group: 'origem' },
    { label: 'PF', value: 'PF', group: 'origem' },
  ]

  // Criamos uma função isolada para renderizar o topo sem quebrar o layout
  const renderHeader = () => (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chips}
      >
        {chips.map(chip => {
          const ativo = chip.group === 'tipo'
            ? filtroTipo === chip.value
            : filtroOrigem === chip.value
          return (
            <TouchableOpacity
              key={chip.label}
              onPress={() => {
                if (chip.group === 'tipo') setFiltroTipo(chip.value as any)
                else setFiltroOrigem(chip.value as any)
              }}
              style={[styles.chip, ativo && styles.chipAtivo]}
            >
              <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                {chip.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {pendentes.length > 0 && (
        <View style={styles.pendentes}>
          <View style={styles.pendentesTopo}>
            <Text style={styles.pendentesQtd}>
              {pendentes.length} aguardando envio
            </Text>
            <TouchableOpacity onPress={enviarPendentes} disabled={enviando} hitSlop={8}>
              <Text style={styles.pendentesAcao}>
                {enviando ? 'Enviando...' : 'Enviar agora'}
              </Text>
            </TouchableOpacity>
          </View>
          {pendentes.map(p => <PendenteItem key={p.id} item={p} />)}
        </View>
      )}

      <Text style={styles.contagem}>
        {loading ? 'Carregando...' : `${filtrados.length} lançamento${filtrados.length !== 1 ? 's' : ''}`}
      </Text>
    </View>
  )

  return (
    <View style={styles.screen}>

      {/* Cabeçalho Fixo */}
      <View style={[styles.cabecalho, { paddingTop: insets.top + Spacing.screenTop }]}>
        <Text style={styles.titulo}>Lançamentos</Text>
        <TextInput
          style={styles.busca}
          placeholder="Buscar lançamentos..."
          placeholderTextColor={Palette.faint}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      <FlatList
        data={filtrados}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.vazio}>Nenhum lançamento encontrado.</Text>
          ) : null
        }
        renderItem={({ item, index }) => {
          const novoDia = index === 0 || chaveDia(filtrados[index - 1].data) !== chaveDia(item.data)
          const ultimo = index === filtrados.length - 1
          return (
            <View>
              {novoDia && <Text style={styles.dia}>{tituloDia(item.data)}</Text>}
              <View style={[styles.item, ultimo && styles.itemUltimo]}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitulo} numberOfLines={1}>{item.descricao}</Text>
                  <Text style={styles.itemMeta}>{item.categoria.nome} · {item.origem}</Text>
                </View>
                <Text
                  style={[
                    styles.itemValor,
                    { color: item.tipo === 'RECEITA' ? Palette.green : Palette.red },
                  ]}
                >
                  {item.tipo === 'RECEITA' ? '+' : '−'} {fmt(Number(item.valor))}
                </Text>
              </View>
            </View>
          )
        }}
      />

      <TouchableOpacity onPress={() => setModalAberto(true)} style={styles.novo}>
        <Text style={styles.novoTexto}>+ Novo lançamento</Text>
      </TouchableOpacity>

      <LancamentoModal
        visible={modalAberto}
        onClose={() => setModalAberto(false)}
        onSucesso={carregarLancamentos}
      />

    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  cabecalho: {
    paddingHorizontal: Spacing.screenX,
  },
  titulo: {
    color: Palette.text,
    fontSize: FontSize.title,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.lg,
  },
  busca: {
    color: Palette.text,
    fontSize: FontSize.body,
    borderWidth: 1,
    borderColor: Palette.hairline,
    borderRadius: Radius.button,
    paddingHorizontal: Spacing.xl - Spacing.sm,
    paddingVertical: Spacing.md,
  },
  lista: {
    paddingHorizontal: Spacing.screenX,
    paddingBottom: Spacing.lg,
  },
  chipsScroll: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  chips: {
    gap: Spacing.sm,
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
  pendentes: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  pendentesTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pendentesQtd: {
    color: Palette.amber,
    fontSize: FontSize.label,
  },
  pendentesAcao: {
    color: Palette.text,
    fontSize: FontSize.label,
  },
  contagem: {
    color: Palette.muted,
    fontSize: FontSize.label,
  },
  vazio: {
    color: Palette.muted,
    fontSize: FontSize.body,
    textAlign: 'center',
    paddingVertical: Spacing.xxl + Spacing.lg,
  },
  dia: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    letterSpacing: LetterSpacing.caps,
    textTransform: 'uppercase',
    marginTop: 22,
    marginBottom: Spacing.xxs,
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
  novo: {
    marginHorizontal: Spacing.screenX,
    marginBottom: Spacing.row,
    marginTop: Spacing.sm,
    padding: Spacing.row,
    borderWidth: 1,
    borderColor: Palette.greenBorder,
    borderRadius: Radius.button,
    alignItems: 'center',
  },
  novoTexto: {
    color: Palette.green,
    fontSize: FontSize.body,
  },
})
