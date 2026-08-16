import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpresa } from '../../contexts/empresaContext';
import { getDashboard, type DashboardResponse } from '../../services/dashboard';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Dashboard() {
  const { user } = useAuth()
  const { empresa } = useEmpresa()
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('empresa no lancamentos:', empresa)
    if (!empresa) return
    getDashboard()
      .then(setDashboard)
      .finally(() => setLoading(false))
  }, [empresa])

  const totalReceitas = dashboard?.totalReceitas ?? 0
  const totalDespesas = dashboard?.totalDespesas ?? 0
  const lucro = dashboard?.lucro ?? 0
  const percentualLimite = dashboard?.projecaoFaturamento.percentualLimiteMEI ?? 0
  const projecaoAnual = dashboard?.projecaoFaturamento.projecaoAnual ?? 0
  const limiteAnual = 81000
  const valorRestante = limiteAnual - projecaoAnual

  const statusCor = percentualLimite >= 80 ? '#e03e3e' : percentualLimite >= 50 ? '#d97706' : '#00a86b'
  const statusBg = percentualLimite >= 80 ? 'bg-red-50' : percentualLimite >= 50 ? 'bg-amber-50' : 'bg-green-50'
  const statusLabel = percentualLimite >= 80 ? 'Crítico' : percentualLimite >= 50 ? 'Atenção' : 'OK'

  const saudacao = () => {
    const hora = new Date().getHours()
    if (hora < 12) return 'Bom dia,'
    if (hora < 18) return 'Boa tarde,'
    return 'Boa noite,'
  }

if (loading) {
  return (
    <View className="flex-1 bg-gray-100">
      <View className="bg-[#1a1814] px-6 pt-14 pb-10">
        <View className="h-4 w-24 bg-white/10 rounded mb-2" />
        <View className="h-6 w-40 bg-white/10 rounded mb-6" />
        <View className="h-10 w-48 bg-white/10 rounded" />
      </View>
      <View className="flex-row gap-3 px-4 -mt-5">
        <View className="flex-1 h-20 bg-white rounded-2xl" />
        <View className="flex-1 h-20 bg-white rounded-2xl" />
      </View>
    </View>
  )
}

  return (
    <ScrollView className="flex-1 bg-gray-100" contentContainerStyle={{ paddingBottom: 32 }}>

      <View className="bg-[#1a1814] px-6 pt-14 pb-10">
        <Text className="text-white/50 text-sm font-medium">{saudacao()}</Text>
        <Text className="text-white text-xl font-black mb-6">{user?.nome ?? 'MEI'} 👋</Text>
        <Text className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-1">
          Resultado do mês
        </Text>
        <Text className="text-white text-4xl font-black tracking-tight">
          R$ {fmt(lucro)}
        </Text>
        <Text className="text-white/40 text-xs mt-1.5">
          {lucro >= 0 ? 'Lucro no período' : 'Prejuízo no período'}
        </Text>
      </View>

      <View className="flex-row gap-3 px-4 -mt-5">
        <View className="flex-1 bg-white rounded-2xl p-4 shadow elevation-3">
          <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1.5">
            Entrou
          </Text>
          <Text className="text-lg font-black text-green-600">R$ {fmt(totalReceitas)}</Text>
        </View>
        <View className="flex-1 bg-white rounded-2xl p-4 shadow elevation-3">
          <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1.5">
            Saiu
          </Text>
          <Text className="text-lg font-black text-red-500">R$ {fmt(totalDespesas)}</Text>
        </View>
      </View>

      <View className="bg-white rounded-3xl mx-4 mt-3 p-5 shadow elevation-2">
        <View className="flex-row justify-between items-start mb-4">
          <View>
            <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
              Limite anual MEI
            </Text>
            <Text className="text-3xl font-black" style={{ color: statusCor }}>
              {percentualLimite.toFixed(1)}%
            </Text>
            <Text className="text-xs text-gray-400 mt-1">
              Projeção: R$ {fmt(projecaoAnual)}
            </Text>
          </View>
          <View className={`px-3 py-1 rounded-full ${statusBg}`}>
            <Text className="text-xs font-black" style={{ color: statusCor }}>{statusLabel}</Text>
          </View>
        </View>
        <View className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <View
            className="h-full rounded-full"
            style={{ width: `${Math.min(percentualLimite, 100)}%`, backgroundColor: statusCor }}
          />
        </View>
        <Text className="text-xs text-gray-400 mt-2 text-right">
          R$ {fmt(valorRestante)} restantes
        </Text>
      </View>

      <View className="mx-4 mt-6">
        <Text className="text-xs text-gray-400 font-black uppercase tracking-widest mb-3 px-1">
          Últimos lançamentos
        </Text>
        <View className="gap-2">
          {(dashboard?.transacoesRecentes ?? []).length === 0 ? (
            <View className="bg-white rounded-2xl p-6 items-center">
              <Text className="text-sm text-gray-400">Nenhum lançamento ainda.</Text>
            </View>
          ) : (
            dashboard?.transacoesRecentes.map(t => (
              <View key={t.id} className="bg-white rounded-2xl px-4 py-3.5 flex-row items-center gap-3 shadow-sm">
                <View className={`w-11 h-11 rounded-2xl items-center justify-center ${
                  t.tipo === 'RECEITA' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <Text className="text-xl">{t.tipo === 'RECEITA' ? '💰' : '🛒'}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-gray-900">{t.descricao}</Text>
                  <Text className="text-xs text-gray-400 mt-0.5">
                    {new Date(t.data).toLocaleDateString('pt-BR')} · {t.categoria.nome}
                  </Text>
                </View>
                <Text className={`text-base font-black ${
                  t.tipo === 'RECEITA' ? 'text-green-600' : 'text-red-500'
                }`}>
                  {t.tipo === 'DESPESA' ? '−' : '+'}R$ {fmt(Number(t.valor))}
                </Text>
              </View>
            ))
          )}
        </View>
      </View>

    </ScrollView>
  )
}