import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FontSize, LetterSpacing, Palette, Radius, Spacing } from '../constants/theme';
import type { CategoriaResponse } from '../services/lancamentos';

export interface DadosLancamento {
  tipo: 'RECEITA' | 'DESPESA';
  origem: 'PJ' | 'PF';
  valor: number;
  descricao: string;
  categoria: CategoriaResponse;
}

interface LancamentoFormProps {
  categorias: CategoriaResponse[];
  // Deve lançar erro para manter os dados preenchidos no formulário.
  onSalvar: (dados: DadosLancamento) => Promise<void>;
  onCancelar?: () => void;
}

export default function LancamentoForm({ categorias, onSalvar, onCancelar }: LancamentoFormProps) {
  const [tipo, setTipo] = useState<'RECEITA' | 'DESPESA'>('RECEITA');
  const [origem, setOrigem] = useState<'PJ' | 'PF'>('PJ');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);

  const categoriasFiltradas = categorias.filter(c =>
    c.tipo === tipo && (c.origem === origem || c.origem === 'AMBOS')
  );

  const resetForm = () => {
    setValor('');
    setDescricao('');
    setCategoriaId(null);
    setTipo('RECEITA');
    setOrigem('PJ');
  };

  const handleSalvar = async () => {
    const valorNum = parseFloat(valor.replace(',', '.'));
    const categoria = categoriasFiltradas.find(c => c.id === categoriaId);

    if (!valorNum || valorNum <= 0 || !descricao || !categoria) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    try {
      setSalvando(true);
      await onSalvar({ tipo, origem, valor: valorNum, descricao, categoria });
      resetForm();
    } catch {
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View>
      <Text style={styles.label}>Tipo</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity onPress={() => { setTipo('RECEITA'); setCategoriaId(null); }} style={[styles.toggleBtn, tipo === 'RECEITA' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, tipo === 'RECEITA' && styles.toggleTextActive]}>↑ Entrada</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setTipo('DESPESA'); setCategoriaId(null); }} style={[styles.toggleBtn, tipo === 'DESPESA' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, tipo === 'DESPESA' && styles.toggleTextActive]}>↓ Saída</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Valor</Text>
      <TextInput
        style={styles.inputValor}
        placeholder="R$ 0,00"
        placeholderTextColor={Palette.faint}
        keyboardType="decimal-pad"
        value={valor}
        onChangeText={setValor}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Serviço prestado"
        placeholderTextColor={Palette.faint}
        value={descricao}
        onChangeText={setDescricao}
      />

      <Text style={styles.label}>Categoria</Text>
      <View style={styles.chipRow}>
        {categoriasFiltradas.length === 0 ? (
          <Text style={styles.semCategoria}>Nenhuma categoria disponível para esse tipo.</Text>
        ) : (
          categoriasFiltradas.map(cat => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setCategoriaId(cat.id)}
              style={[styles.chip, categoriaId === cat.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, categoriaId === cat.id && styles.chipTextActive]}>{cat.nome}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <Text style={styles.label}>Isso é para...</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity onPress={() => { setOrigem('PJ'); setCategoriaId(null); }} style={[styles.toggleBtn, origem === 'PJ' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, origem === 'PJ' && styles.toggleTextActive]}>Meu negócio</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setOrigem('PF'); setCategoriaId(null); }} style={[styles.toggleBtn, origem === 'PF' && styles.toggleBtnActive]}>
          <Text style={[styles.toggleText, origem === 'PF' && styles.toggleTextActive]}>Uso pessoal</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleSalvar} disabled={salvando} style={[styles.saveBtn, { opacity: salvando ? 0.6 : 1 }]}>
        <Text style={styles.saveBtnText}>{salvando ? 'Salvando...' : 'Salvar lançamento'}</Text>
      </TouchableOpacity>
      {onCancelar && (
        <TouchableOpacity onPress={onCancelar} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: FontSize.label, letterSpacing: LetterSpacing.label, color: Palette.muted, marginBottom: Spacing.sm },
  input: { borderWidth: 1, borderColor: Palette.hairline, borderRadius: Radius.button, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.base, color: Palette.text, marginBottom: Spacing.lg },
  inputValor: { borderWidth: 1, borderColor: Palette.hairline, borderRadius: Radius.button, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.stat, fontVariant: ['tabular-nums'], color: Palette.text, marginBottom: Spacing.lg },
  toggleRow: { flexDirection: 'row', borderWidth: 1, borderColor: Palette.hairline, borderRadius: Radius.button, padding: 3, marginBottom: Spacing.lg, gap: 3 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: Palette.hairline },
  toggleText: { fontSize: FontSize.body, color: Palette.muted },
  toggleTextActive: { color: Palette.text },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.chip, borderWidth: 1, borderColor: Palette.hairline },
  chipActive: { borderColor: Palette.borderStrong },
  chipText: { fontSize: FontSize.label, color: Palette.muted },
  chipTextActive: { color: Palette.text },
  semCategoria: { fontSize: FontSize.label, color: Palette.muted },
  saveBtn: { borderWidth: 1, borderColor: Palette.greenBorder, borderRadius: Radius.button, padding: Spacing.row, alignItems: 'center', marginBottom: Spacing.sm },
  saveBtnText: { color: Palette.green, fontSize: FontSize.body },
  cancelBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  cancelText: { color: Palette.muted, fontSize: FontSize.body },
});
