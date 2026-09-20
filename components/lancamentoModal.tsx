import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useEmpresa } from '../contexts/empresaContext';
import { createLancamento } from '../services/lancamentos';

interface LancamentoModalProps {
  visible: boolean;
  onClose: () => void;
  onSucesso: () => void;
}

export default function LancamentoModal({ visible, onClose, onSucesso }: LancamentoModalProps) {
  const { empresa, categorias } = useEmpresa();
  const [tipo, setTipo] = useState<'RECEITA' | 'DESPESA'>('RECEITA');
  const [origem, setOrigem] = useState<'PJ' | 'PF'>('PJ');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);

  if (!visible) return null;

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
    if (!empresa) return;
    const valorNum = parseFloat(valor.replace(',', '.'));

    if (!valorNum || !descricao || !categoriaId) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    try {
      setSalvando(true);
      await createLancamento({
        tipo, origem, valor: valorNum, descricao,
        data: new Date().toISOString(),
        empresaId: empresa.id, categoriaId,
      });
      resetForm();
      onClose();
      onSucesso();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o lançamento.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={styles.overlay}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Novo lançamento</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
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
              <TouchableOpacity onPress={() => setOrigem('PJ')} style={[styles.toggleBtn, origem === 'PJ' && styles.toggleBtnActive]}>
                <Text style={[styles.toggleText, origem === 'PJ' && { color: '#2563eb' }]}>🏢 Meu negócio</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setOrigem('PF')} style={[styles.toggleBtn, origem === 'PF' && styles.toggleBtnActive]}>
                <Text style={[styles.toggleText, origem === 'PF' && { color: '#d97706' }]}>👤 Uso pessoal</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={handleSalvar} disabled={salvando} style={[styles.saveBtn, { opacity: salvando ? 0.6 : 1 }]}>
              <Text style={styles.saveBtnText}>{salvando ? 'Salvando...' : 'Salvar lançamento'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', paddingVertical: 8 }}>
              <Text style={{ color: '#9ca3af', fontSize: 14, fontWeight: '600' }}>Cancelar</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32, maxHeight: '85%', width: '100%' },
  handle: { width: 36, height: 4, backgroundColor: '#e5e7eb', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '900', color: '#111827', marginBottom: 20 },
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