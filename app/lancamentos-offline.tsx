import { useEffect, useState } from 'react'
import { Alert, FlatList, KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import LancamentoForm, { type DadosLancamento } from '../components/lancamentoForm'
import PendenteItem from '../components/pendenteItem'
import { usePendentes } from '../hooks/use-pendentes'
import { salvarLancamentoLocal } from '../services/LocalDB'
import { carregarDadosOffline, type DadosOffline } from '../services/offlineCache'

export default function LancamentosOffline() {
  const pendentes = usePendentes()
  const [dados, setDados] = useState<DadosOffline | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    carregarDadosOffline()
      .then(setDados)
      .catch(() => setDados(null))
      .finally(() => setCarregando(false))
  }, [])

  const salvar = async ({ categoria, ...lancamento }: DadosLancamento) => {
    if (!dados) throw new Error('Sem dados offline')
    salvarLancamentoLocal({
      ...lancamento,
      data: new Date().toISOString(),
      categoriaId: categoria.id,
      categoriaNome: categoria.nome,
      empresaId: dados.empresa.id,
    })
    Alert.alert('Salvo no aparelho', 'Será enviado automaticamente quando a internet voltar.')
  }

  const cabecalho = (
    <View style={{ paddingTop: 60, marginBottom: 8 }}>
      <Text style={{ fontSize: 22, fontWeight: '900', color: '#111827', marginBottom: 4 }}>Sem conexão</Text>
      <Text style={{ color: '#6b7280', marginBottom: 20 }}>
        Seus lançamentos ficam salvos no aparelho e são enviados automaticamente quando a internet voltar.
      </Text>

      {carregando ? null : dados ? (
        <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 24 }}>
          <LancamentoForm categorias={dados.categorias} onSalvar={salvar} />
        </View>
      ) : (
        <View style={{ backgroundColor: '#fef3c7', borderRadius: 16, padding: 16, marginBottom: 24 }}>
          <Text style={{ color: '#92400e', fontWeight: '600' }}>
            Para lançar sem internet, entre no app com conexão pelo menos uma vez para carregar sua empresa e categorias.
          </Text>
        </View>
      )}

      <Text style={{ fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, color: '#9ca3af' }}>
        Pendentes de envio ({pendentes.length})
      </Text>
    </View>
  )

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#f3f4f6' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        data={pendentes}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={cabecalho}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 8 }}
        renderItem={({ item }) => <PendenteItem item={item} />}
      />
    </KeyboardAvoidingView>
  )
}
