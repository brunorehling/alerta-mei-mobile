import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FontSize, FontWeight, Palette, Spacing } from '../constants/theme';
import { useEmpresa } from '../contexts/empresaContext';
import { salvarLancamentoLocal } from '../services/LocalDB';
import { createLancamento } from '../services/lancamentos';
import { semConexao } from '../services/sincronizacao';
import LancamentoForm, { type DadosLancamento } from './lancamentoForm';

interface LancamentoModalProps {
  visible: boolean;
  onClose: () => void;
  onSucesso: () => void;
}

export default function LancamentoModal({ visible, onClose, onSucesso }: LancamentoModalProps) {
  const { empresa, categorias } = useEmpresa();

  if (!visible) return null;

  const handleSalvar = async ({ categoria, ...dados }: DadosLancamento) => {
    if (!empresa) throw new Error('Empresa não carregada');

    const lancamento = {
      ...dados,
      data: new Date().toISOString(),
      empresaId: empresa.id,
      categoriaId: categoria.id,
    };

    try {
      await createLancamento(lancamento);
    } catch (erro) {
      if (!semConexao(erro)) {
        Alert.alert('Erro', 'Não foi possível salvar o lançamento.');
        throw erro;
      }
      salvarLancamentoLocal({ ...lancamento, categoriaNome: categoria.nome });
      Alert.alert('Sem conexão', 'O lançamento foi salvo no aparelho e será enviado automaticamente quando a internet voltar.');
    }

    onClose();
    onSucesso();
  };

  return (
    <View style={styles.overlay}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Novo lançamento</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <LancamentoForm categorias={categorias} onSalvar={handleSalvar} onCancelar={onClose} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Palette.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: Palette.hairline, paddingHorizontal: Spacing.screenX, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl, maxHeight: '85%', width: '100%' },
  handle: { width: 36, height: 4, backgroundColor: Palette.faint, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.medium, color: Palette.text, marginBottom: 20 },
});
