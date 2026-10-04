import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { CategoriaResponse } from '../services/lancamentos';

export interface DadosLancamento {
  tipo: 'RECEITA' | 'DESPESA';
  origem: 'PJ' | 'PF';
  valor: number;
  descricao: string;
  categoria: CategoriaResponse;
}

interface LancamentoFormProps {
  categorias: CategoriaResponse[];
  // Deve lançar erro para manter os dados preenchidos no formulário.
  onSalvar: (dados: DadosLancamento) => Promise<void>;
  onCancelar?: () => void;
}

export default function LancamentoForm({ categorias, onSalvar, onCancelar }: LancamentoFormProps) {
  const [tipo, setTipo] = useState<'RECEITA' | 'DESPESA'>('RECEITA');
  const [origem, setOrigem] = useState<'PJ' | 'PF'>('PJ');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);

  const categoriasFiltradas = categorias.filter(c =>
    c.tipo === tipo && (c.origem === origem || c.origem === 'AMBOS')
  );

  const resetForm = () => {
    setValor('');
    setDescricao('');
    setCategoriaId(null);
    setTipo('RECEITA');
    setOrigem('PJ');
  };

  const handleSalvar = async () => {
    const valorNum = parseFloat(valor.replace(',', '.'));
    const categoria = categoriasFiltradas.find(c => c.id === categoriaId);

    if (!valorNum || valorNum <= 0 || !descricao || !categoria) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    try {
      setSalvando(true);
      await onSalvar({ tipo, origem, valor: valorNum, descricao, categoria });
      resetForm();
    } catch {
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View>
      <Text style={styles.label}>Tipo</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity onPress={() => { setTipo('RECEITA'); setCategoriaId(null); }} style={[styles.toggleBtn, tipo === 'RECEITA' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, tipo === 'RECEITA' && styles.toggleTextActive]}>↑ Entrada</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setTipo('DESPESA'); setCategoriaId(null); }} style={[styles.toggleBtn, tipo === 'DESPESA' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, tipo === 'DESPESA' && styles.toggleTextActive]}>↓ Saída</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Valor</Text>
      <TextInput
        style={styles.inputValor}
        placeholder="R$ 0,00"
        placeholderTextColor="#b8b3ac"
        keyboardType="decimal-pad"
        value={valor}
        onChangeText={setValor}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Serviço prestado"
        placeholderTextColor="#b8b3ac"
        value={descricao}
        onChangeText={setDescricao}
      />

      <Text style={styles.label}>Categoria</Text>
      <View style={styles.chipRow}>
        {categoriasFiltradas.length === 0 ? (
          <Text style={{ fontSize: 12, color: '#9ca3af' }}>Nenhuma categoria disponível para esse tipo.</Text>
        ) : (
          categoriasFiltradas.map(cat => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setCategoriaId(cat.id)}
              style={[styles.chip, categoriaId === cat.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, categoriaId === cat.id && styles.chipTextActive]}>{cat.nome}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <Text style={styles.label}>Isso é para...</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity onPress={() => { setOrigem('PJ'); setCategoriaId(null); }} style={[styles.toggleBtn, origem === 'PJ' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, origem === 'PJ' && { color: '#2563eb' }]}>🏢 Meu negócio</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setOrigem('PF'); setCategoriaId(null); }} style={[styles.toggleBtn, origem === 'PF' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, origem === 'PF' && { color: '#d97706' }]}>👤 Uso pessoal</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleSalvar} disabled={salvando} style={[styles.saveBtn, { opacity: salvando ? 0.6 : 1 }]}>
        <Text style={styles.saveBtnText}>{salvando ? 'Salvando...' : 'Salvar lançamento'}</Text>
      </TouchableOpacity>
      {onCancelar && (
        <TouchableOpacity onPress={onCancelar} style={{ alignItems: 'center', paddingVertical: 8 }}>
          <Text style={{ color: '#9ca3af', fontSize: 14, fontWeight: '600' }}>Cancelar</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, color: '#9ca3af', marginBottom: 8 },
  input: { backgroundColor: '#f3f4f6', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 16 },
  inputValor: { backgroundColor: '#f3f4f6', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 20, fontWeight: '900', color: '#111827', marginBottom: 16 },
  toggleRow: { flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2 },
  toggleText: { fontSize: 14, fontWeight: '700', color: '#9ca3af' },
  toggleTextActive: { color: '#111827' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#6b7280' },
  chipTextActive: { color: '#fff' },
  saveBtn: { backgroundColor: '#111827', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginBottom: 8 },
  saveBtnText: { color: '#fff', fontWeight: '900', fontSize: 16 },
});
