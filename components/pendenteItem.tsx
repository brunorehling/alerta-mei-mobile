import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
        <Text style={[styles.valor, { color: item.tipo === 'RECEITA' ? '#16a34a' : '#ef4444' }]}>
          {item.tipo === 'RECEITA' ? '+' : '−'}R$ {fmt(item.valor)}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={item.ultimoErro ? styles.erro : styles.badge}>
          {item.ultimoErro ? `⚠ ${item.ultimoErro}` : '⏳ Aguardando envio'}
        </Text>
        <TouchableOpacity onPress={confirmarExclusao} hitSlop={8}>
          <Text style={styles.excluir}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, gap: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: '#d1d5db' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  descricao: { fontSize: 14, fontWeight: '700', color: '#111827' },
  meta: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  valor: { fontSize: 16, fontWeight: '900' },
  badge: { flex: 1, fontSize: 12, fontWeight: '700', color: '#d97706' },
  erro: { flex: 1, fontSize: 12, fontWeight: '700', color: '#ef4444' },
  excluir: { fontSize: 12, fontWeight: '700', color: '#9ca3af' },
});
