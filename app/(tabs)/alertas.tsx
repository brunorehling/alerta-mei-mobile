import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getAlertas, marcarComoLido as marcarComoLidoApi, type AlertaResponse } from '../../services/alertas';

const statusConfig = {
  ok:      { bg: 'bg-green-50',  border: 'border-green-200',  dot: 'bg-green-500',  tag: 'bg-green-100', tagText: 'text-green-700', label: 'Normal'  },
  aviso:   { bg: 'bg-amber-50',  border: 'border-amber-200',  dot: 'bg-amber-500',  tag: 'bg-amber-100', tagText: 'text-amber-700', label: 'Atenção' },
  info:    { bg: 'bg-blue-50',   border: 'border-blue-200',   dot: 'bg-blue-500',   tag: 'bg-blue-100',  tagText: 'text-blue-700',  label: 'Info'    },
  critico: { bg: 'bg-red-50',    border: 'border-red-200',    dot: 'bg-red-500',    tag: 'bg-red-100',   tagText: 'text-red-700',   label: 'Crítico' },
}

const tipoEmoji: Record<string, string> = {
  DAS: '📄',
  LIMITE: '📊',
  PROJECAO: '📈',
}

const getStatus = (tipo: string): keyof typeof statusConfig => {
  if (tipo === 'CRITICO') return 'critico'
  if (tipo === 'AVISO' || tipo === 'DAS') return 'aviso'
  if (tipo === 'LIMITE') return 'ok'
  return 'info'
}

function AlertasSkeleton() {
  return (
    <ScrollView className="flex-1 bg-gray-100">
      <View className="bg-[#1a1814] px-5 pt-14 pb-10">
        <View className="h-6 w-24 bg-white/20 rounded-full mb-2" />
        <View className="h-3 w-32 bg-white/20 rounded-full" />
      </View>
      <View className="px-4 gap-3 pt-4">
        {[1, 2, 3].map(i => (
          <View key={i} className="h-20 bg-white rounded-2xl" />
        ))}
      </View>
    </ScrollView>
  )
}

export default function Alertas() {
  const [alertas, setAlertas] = useState<AlertaResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<'todos' | 'nao_lidos'>('todos')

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

  if (loading) return <AlertasSkeleton />

  return (
    <ScrollView className="flex-1 bg-gray-100">

      <View className="bg-[#1a1814] px-5 pt-14 pb-10">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-2xl font-black">Alertas</Text>
            <Text className="text-white/70 text-sm mt-1">
              {naoLidos > 0 ? `${naoLidos} não lido${naoLidos > 1 ? 's' : ''}` : 'Tudo em dia'}
            </Text>
          </View>
          {naoLidos > 0 && (
            <TouchableOpacity
              onPress={marcarTodosLidos}
              className="bg-white/20 px-3 py-1.5 rounded-xl"
            >
              <Text className="text-white text-xs font-bold">Marcar todos</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View className="flex-row gap-2 px-4 py-3">
        {(['todos', 'nao_lidos'] as const).map(f => (
          <TouchableOpacity
            key={f}
            onPress={() => setFiltro(f)}
            className={`px-4 py-1.5 rounded-full border ${
              filtro === f ? 'bg-gray-900 border-gray-900' : 'bg-white border-gray-200'
            }`}
          >
            <Text className={`text-xs font-bold ${filtro === f ? 'text-white' : 'text-gray-400'}`}>
              {f === 'todos' ? 'Todos' : 'Não lidos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="px-4 gap-3 pb-8">
        {filtrados.length === 0 ? (
          <View className="items-center py-12">
            <Text className="text-4xl mb-3">✅</Text>
            <Text className="text-gray-400 text-sm font-semibold">Nenhum alerta pendente</Text>
          </View>
        ) : (
          filtrados.map(alerta => {
            const s = statusConfig[getStatus(alerta.tipo)]
            return (
              <View
                key={alerta.id}
                className={`rounded-2xl border p-4 ${s.bg} ${s.border} ${alerta.lido ? 'opacity-50' : ''}`}
              >
                <View className="flex-row items-start gap-3">
                  <View className="w-10 h-10 rounded-xl bg-white items-center justify-center shadow-sm">
                    <Text className="text-lg">{tipoEmoji[alerta.tipo] ?? '🔔'}</Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex-row justify-between items-center mb-1">
                      <Text className="text-sm font-black text-gray-900 flex-1 mr-2">
                        {alerta.tipo}
                      </Text>
                      <View className={`px-2 py-0.5 rounded-full ${s.tag}`}>
                        <Text className={`text-xs font-bold ${s.tagText}`}>{s.label}</Text>
                      </View>
                    </View>
                    <Text className="text-xs text-gray-500 leading-relaxed">{alerta.mensagem}</Text>
                    <Text className="text-xs text-gray-400 mt-1">{formatarData(alerta.data_alerta)}</Text>
                    {!alerta.lido && (
                      <TouchableOpacity
                        onPress={() => marcarLido(alerta.id)}
                        className="mt-2 self-start"
                      >
                        <Text className="text-xs text-gray-400 font-semibold underline">
                          Marcar como lido
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            )
          })
        )}
      </View>

    </ScrollView>
  )
}