import { useEffect, useState } from 'react'
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { initDb, listarPendentes, salvarLancamentoLocal } from '../services/LocalDB'

export default function LancamentosOffline() {
  const [tipo, setTipo] = useState<'entrada' | 'saida'>('entrada')
  const [valor, setValor] = useState('')
  const [descricao, setDescricao] = useState('')
  const [pendentes, setPendentes] = useState<any[]>([])

  useEffect(() => {
    initDb()
    carregarPendentes()
  }, [])

  function carregarPendentes() {
    setPendentes(listarPendentes())
  }

  function salvar() {
    const valorNum = parseFloat(valor.replace(',', '.'))
    if (!valorNum || valorNum <= 0) {
      Alert.alert('Valor inválido', 'Digite um valor válido.')
      return
    }
    salvarLancamentoLocal(tipo, valorNum, descricao, new Date().toISOString())
    setValor('')
    setDescricao('')
    carregarPendentes()
  }

  return (
    <View style={{ flex: 1, padding: 20, paddingTop: 60 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 4 }}>Sem conexão</Text>
      <Text style={{ color: '#888', marginBottom: 20 }}>
        Seus lançamentos serão salvos aqui e enviados quando você fizer login com internet.
      </Text>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        <TouchableOpacity
          onPress={() => setTipo('entrada')}
          style={{ flex: 1, padding: 12, borderRadius: 8, backgroundColor: tipo === 'entrada' ? '#4a9d6f' : '#eee' }}
        >
          <Text style={{ textAlign: 'center', color: tipo === 'entrada' ? '#fff' : '#333' }}>Entrada</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTipo('saida')}
          style={{ flex: 1, padding: 12, borderRadius: 8, backgroundColor: tipo === 'saida' ? '#c0524a' : '#eee' }}
        >
          <Text style={{ textAlign: 'center', color: tipo === 'saida' ? '#fff' : '#333' }}>Saída</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        placeholder="Valor (ex: 150,00)"
        keyboardType="numeric"
        value={valor}
        onChangeText={setValor}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 10 }}
      />
      <TextInput
        placeholder="Descrição (opcional)"
        value={descricao}
        onChangeText={setDescricao}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 14 }}
      />

      <TouchableOpacity onPress={salvar} style={{ backgroundColor: '#333', padding: 14, borderRadius: 8, marginBottom: 24 }}>
        <Text style={{ color: '#fff', textAlign: 'center', fontWeight: '600' }}>Salvar lançamento</Text>
      </TouchableOpacity>

      <Text style={{ fontWeight: '600', marginBottom: 8 }}>Pendentes de envio ({pendentes.length})</Text>
      <FlatList
        data={pendentes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#eee' }}>
            <Text>{item.descricao || '(sem descrição)'}</Text>
            <Text style={{ color: item.tipo === 'entrada' ? '#4a9d6f' : '#c0524a' }}>
              {item.tipo === 'entrada' ? '+' : '-'} R$ {item.valor.toFixed(2)}
            </Text>
          </View>
        )}
      />
    </View>
  )
}