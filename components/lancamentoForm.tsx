import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { Font, FontSize, LetterSpacing, Spacing } from '../constants/theme';
import { createThemedStyles, useColors } from '../hooks/use-app-theme';
import type { CategoriaResponse } from '../services/lancamentos';
import { ChoiceChips, Field, FieldLabel, Halves, PrimaryButton, TextButton } from './am';

export interface DadosLancamento {
  tipo: 'RECEITA' | 'DESPESA';
  origem: 'PJ' | 'PF';
  valor: number;
  descricao: string;
  categoria: CategoriaResponse | null;
}

interface LancamentoFormProps {
  categorias: CategoriaResponse[];
  // Deve lançar erro para manter os dados preenchidos no formulário.
  onSalvar: (dados: DadosLancamento) => Promise<void>;
  onCancelar?: () => void;
  categoriaDepois?: boolean;
}

export default function LancamentoForm({ categorias, onSalvar, onCancelar, categoriaDepois }: LancamentoFormProps) {
  const [tipo, setTipo] = useState<'RECEITA' | 'DESPESA'>('RECEITA');
  const [origem, setOrigem] = useState<'PJ' | 'PF'>('PJ');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const s = useStyles();
  const c = useColors();

  const categoriasFiltradas = categorias.filter(cat =>
    cat.tipo === tipo && (cat.origem === origem || cat.origem === 'AMBOS')
  );

  const resetForm = () => {
    setValor('');
    setDescricao('');
    setCategoriaId(null);
    setTipo('RECEITA');
    setOrigem('PJ');
  };

  const handleSalvar = async () => {
    const valorNum = parseFloat(valor.replace(/\./g, '').replace(',', '.'));
    const categoria = categoriasFiltradas.find(cat => cat.id === categoriaId) ?? null;

    if (!valorNum || valorNum <= 0 || !descricao.trim() || (!categoriaDepois && !categoria)) {
      Alert.alert('Atenção', categoriaDepois ? 'Preencha valor e descrição.' : 'Preencha valor, descrição e categoria.');
      return;
    }

    try {
      setSalvando(true);
      await onSalvar({ tipo, origem, valor: valorNum, descricao: descricao.trim(), categoria });
      resetForm();
    } catch {
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View>
      <Halves
        value={tipo}
        onChange={v => { setTipo(v); setCategoriaId(null); }}
        options={[
          { label: 'Entrada', value: 'RECEITA', tone: 'verde', icon: 'arrow-up' },
          { label: 'Saída', value: 'DESPESA', tone: 'vermelha', icon: 'arrow-down' },
        ]}
      />

      <View style={s.bloco}>
        <FieldLabel>Valor</FieldLabel>
        <View style={s.valor}>
          <Text style={s.moeda}>R$</Text>
          <TextInput
            style={s.valorInput}
            placeholder="0,00"
            placeholderTextColor={c.ruleStrong}
            keyboardType="decimal-pad"
            value={valor}
            onChangeText={setValor}
            accessibilityLabel="Valor"
          />
        </View>
      </View>

      <View style={s.bloco}>
        <Field
          label="Descrição"
          placeholder="Ex.: serviço prestado"
          value={descricao}
          onChangeText={setDescricao}
        />
      </View>

      <FieldLabel>Categoria</FieldLabel>
      {categoriaDepois ? (
        <Text style={s.semCategoria}>Você escolhe a categoria depois de entrar no app com internet.</Text>
      ) : categoriasFiltradas.length === 0 ? (
        <Text style={s.semCategoria}>Nenhuma categoria para esse tipo. Crie uma em Ajustes › Categorias.</Text>
      ) : (
        <ChoiceChips
          value={categoriaId}
          onChange={setCategoriaId}
          options={categoriasFiltradas.map(cat => ({ label: cat.nome, value: cat.id }))}
        />
      )}

      <View style={s.bloco}>
        <FieldLabel>Isso é para…</FieldLabel>
        <Halves
          value={origem}
          onChange={v => { setOrigem(v); setCategoriaId(null); }}
          options={[
            { label: 'Meu negócio', value: 'PJ', tone: 'azul' },
            { label: 'Uso pessoal', value: 'PF', tone: 'lilas' },
          ]}
        />
      </View>

      <PrimaryButton
        label="Salvar lançamento"
        onPress={handleSalvar}
        loading={salvando}
        style={{ marginTop: Spacing.xl }}
      />
      {onCancelar && (
        <View style={{ alignItems: 'center', marginTop: Spacing.xs }}>
          <TextButton label="Cancelar" onPress={onCancelar} tone="muted" />
        </View>
      )}
    </View>
  );
}

const useStyles = createThemedStyles(c => ({
  bloco: { marginTop: Spacing.lg },
  valor: { flexDirection: 'row', alignItems: 'baseline', gap: 6, borderBottomWidth: 2, borderBottomColor: c.text, paddingBottom: 2 },
  moeda: { fontFamily: Font.display, fontSize: 28, color: c.text },
  valorInput: {
    flex: 1, fontFamily: Font.display, fontSize: FontSize.valor, letterSpacing: LetterSpacing.hero, color: c.text,
    paddingVertical: 0, fontVariant: ['tabular-nums'],
  },
  semCategoria: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted },
}));
