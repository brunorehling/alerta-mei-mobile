import { useState } from 'react';
import { Alert, Modal, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Font, Radius, Spacing } from '../constants/theme';
import { createThemedStyles } from '../hooks/use-app-theme';
import { useAlturaTeclado } from '../hooks/use-teclado';
import { createCategoria } from '../services/categorias';
import { Field, FieldLabel, Halves, PrimaryButton, Segmented, TextButton } from './am';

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
  const s = useStyles();
  const teclado = useAlturaTeclado();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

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
      {/* O painel sobe junto com o teclado para o botão Salvar não ficar escondido */}
      <View style={[s.overlay, { paddingBottom: teclado }]}>
        <View>
          <View style={[s.sheet, { maxHeight: height - teclado - insets.top - Spacing.lg }]}>
            <View style={s.handle} />
            <Text style={s.title}>Nova categoria</Text>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Field label="Nome" placeholder="Ex.: Combustível" value={nome} onChangeText={setNome} />

              <FieldLabel>Tipo</FieldLabel>
              <Halves
                value={tipo}
                onChange={setTipo}
                options={[
                  { label: 'Entrada', value: 'RECEITA', tone: 'verde', icon: 'arrow-up' },
                  { label: 'Saída', value: 'DESPESA', tone: 'vermelha', icon: 'arrow-down' },
                ]}
              />

              <View style={{ marginTop: Spacing.lg }}>
                <FieldLabel>Vale para</FieldLabel>
                <Segmented<'PJ' | 'PF' | 'AMBOS'>
                  value={origem}
                  onChange={setOrigem}
                  options={[
                    { label: 'Meu negócio', value: 'PJ', tone: 'azul' },
                    { label: 'Uso pessoal', value: 'PF', tone: 'lilas' },
                    { label: 'Os dois', value: 'AMBOS' },
                  ]}
                />
              </View>

              <PrimaryButton label="Salvar categoria" onPress={handleSalvar} loading={salvando} style={{ marginTop: Spacing.xl }} />
              <View style={{ alignItems: 'center', marginTop: Spacing.xs }}>
                <TextButton label="Cancelar" onPress={onClose} tone="muted" />
              </View>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createThemedStyles(c => ({
  overlay: { flex: 1, backgroundColor: c.scrim, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.bg, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet,
    paddingHorizontal: Spacing.screenX, paddingTop: 10, paddingBottom: Spacing.xl,
  },
  handle: { width: 40, height: 5, backgroundColor: c.ruleStrong, borderRadius: 3, alignSelf: 'center', marginBottom: 14 },
  title: { fontFamily: Font.display, fontSize: 24, color: c.text, textTransform: 'uppercase', marginBottom: Spacing.lg },
}));
