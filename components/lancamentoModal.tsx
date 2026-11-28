import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Font, Radius, Spacing } from '../constants/theme';
import { useEmpresa } from '../contexts/empresaContext';
import { createThemedStyles } from '../hooks/use-app-theme';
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
  const s = useStyles();

  if (!visible) return null;

  const handleSalvar = async ({ categoria, ...dados }: DadosLancamento) => {
    if (!empresa || !categoria) throw new Error('Empresa ou categoria não carregada');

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
    <View style={s.overlay}>
      <Pressable style={StyleFill} onPress={onClose} accessibilityLabel="Fechar" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
        <View style={s.sheet}>
          <View style={s.handle} />
          <Text style={s.title}>Novo lançamento</Text>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <LancamentoForm categorias={categorias} onSalvar={handleSalvar} onCancelar={onClose} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const StyleFill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

const useStyles = createThemedStyles(c => ({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: c.scrim, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.bg, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet,
    paddingHorizontal: Spacing.screenX, paddingTop: 10, paddingBottom: Spacing.xl, maxHeight: '90%', width: '100%',
  },
  handle: { width: 40, height: 5, backgroundColor: c.ruleStrong, borderRadius: 3, alignSelf: 'center', marginBottom: 14 },
  title: { fontFamily: Font.display, fontSize: 24, color: c.text, textTransform: 'uppercase', marginBottom: Spacing.lg },
}));
