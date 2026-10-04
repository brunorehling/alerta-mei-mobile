import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import LancamentoModal from '../../components/lancamentoModal';
import PendenteItem from '../../components/pendenteItem';
import { useEmpresa } from '../../contexts/empresaContext';
import { usePendentes } from '../../hooks/use-pendentes';
import { getLancamentos, type LancamentoResponse } from '../../services/lancamentos';
import { sincronizarPendentes } from '../../services/sincronizacao';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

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

  const formatarData = (dataISO: string) => new Date(dataISO).toLocaleDateString('pt-BR')

  // Criamos uma função isolada para renderizar o topo sem quebrar o layout
  const renderHeader = () => (
    <View className="mb-2">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="py-3"
        contentContainerStyle={{ gap: 8 }}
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
              className={`px-4 py-2.5 rounded-full border items-center justify-center ${
                ativo ? 'bg-gray-900 border-gray-900' : 'bg-white border-gray-200'
              }`}
            >
              <Text className={`text-xs font-bold ${ativo ? 'text-white' : 'text-gray-400'}`}>
                {chip.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {pendentes.length > 0 && (
        <View className="gap-2 mb-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-amber-600 font-bold">
              {pendentes.length} aguardando envio
            </Text>
            <TouchableOpacity onPress={enviarPendentes} disabled={enviando}>
              <Text className="text-xs font-bold text-gray-900">
                {enviando ? 'Enviando...' : 'Enviar agora'}
              </Text>
            </TouchableOpacity>
          </View>
          {pendentes.map(p => <PendenteItem key={p.id} item={p} />)}
        </View>
      )}

      <Text className="text-xs text-gray-400 font-semibold mt-1">
        {loading ? 'Carregando...' : `${filtrados.length} lançamento${filtrados.length !== 1 ? 's' : ''}`}
      </Text>
    </View>
  )

  return (
    <View className="flex-1 bg-gray-100">

      {/* Cabeçalho Fixo */}
      <View className="bg-[#1a1814] px-5 pb-5 pt-14">
        <Text className="text-white text-2xl font-black mb-4">Lançamentos</Text>
        <View className="bg-white/20 rounded-xl px-4 py-2.5">
          <TextInput
            className="text-white text-base font-medium"
            placeholder="Buscar lançamentos..."
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={busca}
            onChangeText={setBusca}
          />
        </View>
      </View>

      {/* Lista Principal */}
      <FlatList
        data={filtrados}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={renderHeader} // Moveu os filtros de forma limpa para dentro da FlatList
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100, gap: 8 }}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center py-12">
              <Text className="text-gray-400 text-sm">Nenhum lançamento encontrado.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View className="bg-white rounded-2xl px-4 py-3.5 flex-row items-center gap-3 shadow-sm">
            <View className={`w-11 h-11 rounded-2xl items-center justify-center ${
              item.tipo === 'RECEITA' ? 'bg-green-50' : 'bg-red-50'
            }`}>
              <Text className="text-xl">{item.tipo === 'RECEITA' ? '💰' : '🛒'}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-gray-900">{item.descricao}</Text>
              <View className="flex-row items-center gap-1.5 mt-0.5">
                <Text className="text-xs text-gray-400">{formatarData(item.data)}</Text>
                <Text className="text-xs text-gray-300">·</Text>
                <Text className="text-xs text-gray-400">{item.categoria.nome}</Text>
                <View className={`px-1.5 py-0.5 rounded ${
                  item.origem === 'PJ' ? 'bg-blue-50' : 'bg-amber-50'
                }`}>
                  <Text className={`text-xs font-bold ${
                    item.origem === 'PJ' ? 'text-blue-600' : 'text-amber-600'
                  }`}>
                    {item.origem}
                  </Text>
                </View>
              </View>
            </View>
            <Text className={`text-base font-black ${
              item.tipo === 'RECEITA' ? 'text-green-600' : 'text-red-500'
            }`}>
              {item.tipo === 'RECEITA' ? '+' : '−'}R$ {fmt(Number(item.valor))}
            </Text>
          </View>
        )}
      />

      <TouchableOpacity
        onPress={() => setModalAberto(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-[#1a1814] rounded-2xl items-center justify-center shadow-lg z-40"
        style={{ elevation: 6 }}
      >
        <Text className="text-white text-2xl font-black">+</Text>
      </TouchableOpacity>

      <LancamentoModal
        visible={modalAberto}
        onClose={() => setModalAberto(false)}
        onSucesso={carregarLancamentos}
      />

    </View>
  )
}
