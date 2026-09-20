import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createCategoria } from '../services/categorias';

interface CategoriaModalProps {
  visible: boolean;
  onClose: () => void;
  onSucesso: () => void;
}

export default function CategoriaModal({ visible, onClose, onSucesso }: CategoriaModalProps) {
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<'RECEITA' | 'DESPESA'>('RECEITA');
  const [origem, setOrigem] = useState<'PJ' | 'PF' | 'AMBOS'>('AMBOS');
  const [salvando, setSalvando] = useState(false);

  const resetForm = () => {
    setNome('');
    setTipo('RECEITA');
    setOrigem('AMBOS');
  };

  const handleSalvar = async () => {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Digite o nome da categoria.');
      return;
    }
    try {
      setSalvando(true);
      await createCategoria({ nome: nome.trim(), tipo, origem });
      resetForm();
      onClose();
      onSucesso();
    } catch {
      Alert.alert('Erro', 'Não foi possível criar a categoria.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.title}>Nova categoria</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Combustível"
                placeholderTextColor="#b8b3ac"
                value={nome}
                onChangeText={setNome}
              />

              <Text style={styles.label}>Tipo</Text>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  onPress={() => setTipo('RECEITA')}
                  style={[styles.toggleBtn, tipo === 'RECEITA' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, tipo === 'RECEITA' && styles.toggleTextActive]}>↑ Receita</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setTipo('DESPESA')}
                  style={[styles.toggleBtn, tipo === 'DESPESA' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, tipo === 'DESPESA' && styles.toggleTextActive]}>↓ Despesa</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Se aplica a</Text>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  onPress={() => setOrigem('PJ')}
                  style={[styles.toggleBtn, origem === 'PJ' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, origem === 'PJ' && { color: '#2563eb' }]}>🏢 PJ</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('PF')}
                  style={[styles.toggleBtn, origem === 'PF' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, origem === 'PF' && { color: '#d97706' }]}>👤 PF</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('AMBOS')}
                  style={[styles.toggleBtn, origem === 'AMBOS' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, origem === 'AMBOS' && { color: '#9333ea' }]}>⚡ Ambos</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleSalvar}
                disabled={salvando}
                style={[styles.saveBtn, { opacity: salvando ? 0.6 : 1 }]}
              >
                <Text style={styles.saveBtnText}>{salvando ? 'Salvando...' : 'Salvar categoria'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', paddingVertical: 8 }}>
                <Text style={{ color: '#9ca3af', fontSize: 14, fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32, maxHeight: '85%' },
  handle: { width: 36, height: 4, backgroundColor: '#e5e7eb', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '900', color: '#111827', marginBottom: 20 },
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, color: '#9ca3af', marginBottom: 8 },
  input: { backgroundColor: '#f3f4f6', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 16 },
  toggleRow: { flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2 },
  toggleText: { fontSize: 14, fontWeight: '700', color: '#9ca3af' },
  toggleTextActive: { color: '#111827' },
  saveBtn: { backgroundColor: '#111827', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginBottom: 8 },
  saveBtnText: { color: '#fff', fontWeight: '900', fontSize: 16 },
});