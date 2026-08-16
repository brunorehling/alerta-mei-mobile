import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useEmpresa } from '../../contexts/empresaContext';
import { getDRE, type DREResponse } from '../../services/dre';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function DRESkeleton() {
  return (
    <ScrollView className="flex-1 bg-gray-100">
      <View className="bg-[#1a1814] px-5 pt-14 pb-10">
        <View className="h-3 w-24 bg-white/20 rounded-full self-center mb-4" />
        <View className="h-3 w-28 bg-white/20 rounded-full mb-2" />
        <View className="h-10 w-40 bg-white/20 rounded-xl" />
      </View>
      <View className="bg-white rounded-3xl mx-4 -mt-5 shadow overflow-hidden p-4 gap-3">
        {[1, 2, 3, 4].map(i => (
          <View key={i} className="h-4 bg-gray-100 rounded-full" />
        ))}
      </View>
    </ScrollView>
  )
}

export default function DRE() {
  const { empresa } = useEmpresa()
  const [dre, setDre] = useState<DREResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [mesIdx, setMesIdx] = useState(new Date().getMonth())
  const [ano, setAno] = useState(new Date().getFullYear())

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

  if (loading) return <DRESkeleton />

  const resultadoMes = dre?.resultadoMes ?? 0
  const isPositivo = resultadoMes >= 0
  const totalReceitas = dre?.receitas.total ?? 0
  const totalDespesas = dre?.despesas.total ?? 0
  const variacao = dre?.comparacaoMesAnterior.variacaoPercentual ?? 0

  return (
    <ScrollView className="flex-1 bg-gray-100">
      <View className="bg-[#1a1814] px-5 pt-14 pb-10">
        <View className="flex-row items-center gap-3 mb-4">
          <TouchableOpacity
            onPress={mesAnterior}
            className="bg-white/20 w-8 h-8 rounded-xl items-center justify-center"
          >
            <Text className="text-white font-bold">‹</Text>
          </TouchableOpacity>
          <Text className="text-white/80 text-sm font-semibold flex-1 text-center">
            {meses[mesIdx]} {ano}
          </Text>
          <TouchableOpacity
            onPress={proximoMes}
            className="bg-white/20 w-8 h-8 rounded-xl items-center justify-center"
          >
            <Text className="text-white font-bold">›</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-1">
          Resultado do mês
        </Text>
        <Text className="text-white text-4xl font-black tracking-tight">
          R$ {fmt(resultadoMes)}
        </Text>
        <Text className="text-white/50 text-xs mt-1">
          {isPositivo ? 'Lucro líquido' : 'Prejuízo líquido'}
        </Text>
      </View>

      <View className="bg-white rounded-3xl mx-4 -mt-5 shadow overflow-hidden">
        <View className="px-4 py-2 bg-gray-50 border-b border-gray-100">
          <Text className="text-xs font-black uppercase tracking-widest text-gray-400">Receitas</Text>
        </View>
        {(dre?.receitas.categorias ?? []).length === 0 ? (
          <View className="px-4 py-4">
            <Text className="text-xs text-gray-400">Nenhuma receita neste mês.</Text>
          </View>
        ) : (
          dre?.receitas.categorias.map(c => (
            <View key={c.categoriaId} className="flex-row justify-between items-center px-4 py-3 border-b border-gray-50">
              <Text className="text-sm text-gray-600 font-semibold">{c.categoria}</Text>
              <Text className="text-sm font-bold text-green-600">R$ {fmt(c.total)}</Text>
            </View>
          ))
        )}
        <View className="flex-row justify-between items-center px-4 py-3 bg-gray-50 border-b border-gray-100">
          <Text className="text-sm font-black text-gray-900">Total receitas</Text>
          <Text className="text-sm font-black text-green-600">R$ {fmt(totalReceitas)}</Text>
        </View>

        <View className="px-4 py-2 bg-gray-50 border-b border-gray-100">
          <Text className="text-xs font-black uppercase tracking-widest text-gray-400">Despesas</Text>
        </View>
        {(dre?.despesas.categorias ?? []).length === 0 ? (
          <View className="px-4 py-4">
            <Text className="text-xs text-gray-400">Nenhuma despesa neste mês.</Text>
          </View>
        ) : (
          dre?.despesas.categorias.map(c => (
            <View key={c.categoriaId} className="flex-row justify-between items-center px-4 py-3 border-b border-gray-50">
              <Text className="text-sm text-gray-600 font-semibold">{c.categoria}</Text>
              <Text className="text-sm font-bold text-red-500">−R$ {fmt(c.total)}</Text>
            </View>
          ))
        )}
        <View className="flex-row justify-between items-center px-4 py-3 bg-gray-50 border-b border-gray-100">
          <Text className="text-sm font-black text-gray-900">Total despesas</Text>
          <Text className="text-sm font-black text-red-500">−R$ {fmt(totalDespesas)}</Text>
        </View>

        <View className={`flex-row justify-between items-center px-4 py-4 ${isPositivo ? 'bg-green-50' : 'bg-red-50'}`}>
          <Text className="text-base font-black text-gray-900">Resultado</Text>
          <Text className={`text-lg font-black ${isPositivo ? 'text-green-600' : 'text-red-500'}`}>
            {isPositivo ? '' : '−'}R$ {fmt(Math.abs(resultadoMes))}
          </Text>
        </View>
      </View>

      <View className="mx-4 mt-4 mb-8">
        <Text className="text-sm font-black text-gray-900 mb-3">Vs. mês anterior</Text>
        <View className="flex-row gap-3">
          <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
            <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
              {meses[mesIdx === 0 ? 11 : mesIdx - 1]}
            </Text>
            <Text className="text-lg font-black text-blue-600">
              R$ {fmt(dre?.comparacaoMesAnterior.mesAnterior ?? 0)}
            </Text>
          </View>
          <View className="flex-1 bg-white rounded-2xl p-4 shadow-sm">
            <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
              Variação
            </Text>
            <Text className={`text-lg font-black ${variacao >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {variacao >= 0 ? '▲' : '▼'} {Math.abs(variacao).toFixed(0)}%
            </Text>
          </View>
        </View>
      </View>

    </ScrollView>
  )
}