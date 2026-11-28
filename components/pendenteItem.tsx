import { Alert, Pressable, Text, View } from 'react-native';
import { Font, FontSize, Spacing } from '../constants/theme';
import { createThemedStyles } from '../hooks/use-app-theme';
import { removerPendente, type LancamentoPendente } from '../services/LocalDB';
import { fmt } from '../utils/format';
import { Tag } from './am';

export default function PendenteItem({ item, ultimo, onCompletar }: { item: LancamentoPendente; ultimo?: boolean; onCompletar?: () => void }) {
  const s = useStyles();
  const entrada = item.tipo === 'RECEITA';
  const semCategoria = item.categoriaId === null;

  const confirmarExclusao = () => {
    Alert.alert('Excluir lançamento', 'Este lançamento ainda não foi enviado e será descartado.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => removerPendente(item.id) },
    ]);
  };

  const hora = new Date(item.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[s.row, ultimo && s.ultimo]}>
      <Tag origem={item.origem} />
      <View style={s.info}>
        <Text style={s.titulo} numberOfLines={1}>{item.descricao || '(sem descrição)'}</Text>
        {semCategoria ? (
          <Text style={s.falta} numberOfLines={2}>
            {onCompletar ? 'Falta escolher a categoria' : `Categoria depois de entrar · ${hora}`}
          </Text>
        ) : (
          <Text style={item.ultimoErro ? s.erro : s.meta} numberOfLines={2}>
            {item.ultimoErro ? item.ultimoErro : `${item.categoriaNome ? `${item.categoriaNome} · ` : ''}${hora}`}
          </Text>
        )}
      </View>
      <View style={s.lado}>
        <Text style={[s.valor, entrada ? s.in : s.out]}>{entrada ? '+' : '−'} {fmt(item.valor)}</Text>
        <View style={s.acoes}>
          {semCategoria && onCompletar && (
            <Pressable onPress={onCompletar} hitSlop={10} accessibilityRole="button">
              <Text style={s.completar}>Completar</Text>
            </Pressable>
          )}
          <Pressable onPress={confirmarExclusao} hitSlop={10} accessibilityRole="button">
            <Text style={s.excluir}>Excluir</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(c => ({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 10, paddingHorizontal: 14,
    borderTopWidth: 1, borderTopColor: c.amarelaLine,
  },
  ultimo: {},
  info: { flex: 1, minWidth: 0 },
  titulo: { fontFamily: Font.regular, fontSize: FontSize.base, color: c.text },
  meta: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.muted, marginTop: 2 },
  erro: { fontFamily: Font.medium, fontSize: FontSize.label, color: c.vermelhaTxt, marginTop: 2 },
  lado: { alignItems: 'flex-end', gap: 2 },
  valor: { fontFamily: Font.bold, fontSize: FontSize.base, fontVariant: ['tabular-nums'] },
  in: { color: c.verdeTxt },
  out: { color: c.vermelhaTxt },
  excluir: { fontFamily: Font.semibold, fontSize: FontSize.label, color: c.muted },
  acoes: { flexDirection: 'row', gap: Spacing.md },
  completar: { fontFamily: Font.bold, fontSize: FontSize.label, color: c.text, textDecorationLine: 'underline' },
  falta: { fontFamily: Font.medium, fontSize: FontSize.label, color: c.text2, marginTop: 2 },
}));
