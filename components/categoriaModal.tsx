import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FontSize, FontWeight, LetterSpacing, Palette, Radius, Spacing } from '../constants/theme';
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
                placeholderTextColor={Palette.faint}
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
                  <Text style={[styles.toggleText, origem === 'PJ' && styles.toggleTextActive]}>PJ</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('PF')}
                  style={[styles.toggleBtn, origem === 'PF' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, origem === 'PF' && styles.toggleTextActive]}>PF</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('AMBOS')}
                  style={[styles.toggleBtn, origem === 'AMBOS' && styles.toggleBtnActive]}
                >
                  <Text style={[styles.toggleText, origem === 'AMBOS' && styles.toggleTextActive]}>Ambos</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleSalvar}
                disabled={salvando}
                style={[styles.saveBtn, { opacity: salvando ? 0.6 : 1 }]}
              >
                <Text style={styles.saveBtnText}>{salvando ? 'Salvando...' : 'Salvar categoria'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Palette.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: Palette.hairline, paddingHorizontal: Spacing.screenX, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl, maxHeight: '85%' },
  handle: { width: 36, height: 4, backgroundColor: Palette.faint, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.medium, color: Palette.text, marginBottom: 20 },
  label: { fontSize: FontSize.label, letterSpacing: LetterSpacing.label, color: Palette.muted, marginBottom: Spacing.sm },
  input: { borderWidth: 1, borderColor: Palette.hairline, borderRadius: Radius.button, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.base, color: Palette.text, marginBottom: Spacing.lg },
  toggleRow: { flexDirection: 'row', borderWidth: 1, borderColor: Palette.hairline, borderRadius: Radius.button, padding: 3, marginBottom: Spacing.lg, gap: 3 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: Palette.hairline },
  toggleText: { fontSize: FontSize.body, color: Palette.muted },
  toggleTextActive: { color: Palette.text },
  saveBtn: { borderWidth: 1, borderColor: Palette.greenBorder, borderRadius: Radius.button, padding: Spacing.row, alignItems: 'center', marginBottom: Spacing.sm },
  saveBtnText: { color: Palette.green, fontSize: FontSize.body },
  cancelBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  cancelText: { color: Palette.muted, fontSize: FontSize.body },
});