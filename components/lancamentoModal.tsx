import { Alert, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Font, Radius, Spacing } from '../constants/theme';
import { useEmpresa } from '../contexts/empresaContext';
import { createThemedStyles } from '../hooks/use-app-theme';
import { useAlturaTeclado } from '../hooks/use-teclado';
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
  const teclado = useAlturaTeclado();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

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
    // O painel sobe junto com o teclado para o botão Salvar não ficar escondido
    <View style={[s.overlay, { paddingBottom: teclado }]}>
      <Pressable style={StyleFill} onPress={onClose} accessibilityLabel="Fechar" />
      <View style={{ width: '100%' }}>
        <View style={[s.sheet, { maxHeight: height - teclado - insets.top - Spacing.lg }]}>
          <View style={s.handle} />
          <Text style={s.title}>Novo lançamento</Text>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <LancamentoForm categorias={categorias} onSalvar={handleSalvar} onCancelar={onClose} />
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const StyleFill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

const useStyles = createThemedStyles(c => ({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: c.scrim, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.bg, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet,
    paddingHorizontal: Spacing.screenX, paddingTop: 10, paddingBottom: Spacing.xl, width: '100%',
  },
  handle: { width: 40, height: 5, backgroundColor: c.ruleStrong, borderRadius: 3, alignSelf: 'center', marginBottom: 14 },
  title: { fontFamily: Font.display, fontSize: 24, color: c.text, textTransform: 'uppercase', marginBottom: Spacing.lg },
}));
