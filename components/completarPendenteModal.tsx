import { useState } from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import { Font, FontSize, Radius, Spacing } from '../constants/theme';
import { createThemedStyles } from '../hooks/use-app-theme';
import { completarPendente, type LancamentoPendente } from '../services/LocalDB';
import type { CategoriaResponse } from '../services/lancamentos';
import { fmt } from '../utils/format';
import { ChoiceChips, FieldLabel, PrimaryButton, Tag, TextButton } from './am';

interface CompletarPendenteModalProps {
  item: LancamentoPendente | null;
  categorias: CategoriaResponse[];
  onClose: () => void;
  onCompletado: () => void;
}

export default function CompletarPendenteModal({ item, categorias, onClose, onCompletado }: CompletarPendenteModalProps) {
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const s = useStyles();

  const fechar = () => {
    setCategoriaId(null);
    onClose();
  };

  if (!item) return null;

  const entrada = item.tipo === 'RECEITA';
  const opcoes = categorias.filter(cat =>
    cat.tipo === item.tipo && (cat.origem === item.origem || cat.origem === 'AMBOS')
  );
  const categoria = opcoes.find(cat => cat.id === categoriaId);

  const salvar = () => {
    if (!categoria) return;
    completarPendente(item.id, categoria.id, categoria.nome);
    setCategoriaId(null);
    onCompletado();
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={fechar}>
      <View style={s.overlay}>
        <View style={s.sheet}>
          <View style={s.handle} />
          <Text style={s.title}>Completar lançamento</Text>

          <View style={s.resumo}>
            <Tag origem={item.origem} />
            <Text style={s.descricao} numberOfLines={1}>{item.descricao}</Text>
            <Text style={[s.valor, entrada ? s.in : s.out]}>{entrada ? '+' : '−'} {fmt(item.valor)}</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <FieldLabel>Categoria</FieldLabel>
            {opcoes.length === 0 ? (
              <Text style={s.aviso}>
                Nenhuma categoria de {entrada ? 'entrada' : 'saída'} para {item.origem}. Crie uma em Ajustes › Categorias.
              </Text>
            ) : (
              <ChoiceChips
                value={categoriaId}
                onChange={setCategoriaId}
                options={opcoes.map(cat => ({ label: cat.nome, value: cat.id }))}
              />
            )}

            <PrimaryButton
              label="Salvar e enviar"
              onPress={salvar}
              disabled={!categoria}
              style={{ marginTop: Spacing.xl }}
            />
            <View style={{ alignItems: 'center', marginTop: Spacing.xs }}>
              <TextButton label="Cancelar" onPress={fechar} tone="muted" />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createThemedStyles(c => ({
  overlay: { flex: 1, backgroundColor: c.scrim, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.bg, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet,
    paddingHorizontal: Spacing.screenX, paddingTop: 10, paddingBottom: Spacing.xl, maxHeight: '90%',
  },
  handle: { width: 40, height: 5, backgroundColor: c.ruleStrong, borderRadius: 3, alignSelf: 'center', marginBottom: 14 },
  title: { fontFamily: Font.display, fontSize: 24, color: c.text, textTransform: 'uppercase', marginBottom: Spacing.lg },
  resumo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.lg },
  descricao: { flex: 1, fontFamily: Font.regular, fontSize: FontSize.base, color: c.text },
  valor: { fontFamily: Font.bold, fontSize: FontSize.base, fontVariant: ['tabular-nums'] },
  in: { color: c.verdeTxt },
  out: { color: c.vermelhaTxt },
  aviso: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted },
}));
