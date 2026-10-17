import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontSize, Palette, Radius, Spacing } from '../constants/theme';
import { removerPendente, type LancamentoPendente } from '../services/LocalDB';

const fmt = (val: number) =>
  val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PendenteItem({ item }: { item: LancamentoPendente }) {
  const confirmarExclusao = () => {
    Alert.alert('Excluir lançamento', 'Este lançamento ainda não foi enviado e será descartado.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => removerPendente(item.id) },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.descricao}>{item.descricao || '(sem descrição)'}</Text>
          <Text style={styles.meta}>
            {new Date(item.data).toLocaleDateString('pt-BR')}
            {item.categoriaNome ? ` · ${item.categoriaNome}` : ''} · {item.origem}
          </Text>
        </View>
        <Text style={[styles.valor, { color: item.tipo === 'RECEITA' ? Palette.green : Palette.red }]}>
          {item.tipo === 'RECEITA' ? '+' : '−'} {fmt(item.valor)}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={item.ultimoErro ? styles.erro : styles.badge}>
          {item.ultimoErro ? `⚠ ${item.ultimoErro}` : 'Aguardando envio'}
        </Text>
        <TouchableOpacity onPress={confirmarExclusao} hitSlop={8}>
          <Text style={styles.excluir}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.button, paddingHorizontal: Spacing.row, paddingVertical: Spacing.md, gap: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: Palette.faint },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  descricao: { fontSize: FontSize.base, color: Palette.text },
  meta: { fontSize: FontSize.label, color: Palette.faint, marginTop: 3 },
  valor: { fontSize: FontSize.base, fontVariant: ['tabular-nums'] },
  badge: { flex: 1, fontSize: FontSize.label, color: Palette.amber },
  erro: { flex: 1, fontSize: FontSize.label, color: Palette.red },
  excluir: { fontSize: FontSize.label, color: Palette.muted },
});
