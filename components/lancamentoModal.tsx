import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useEmpresa } from '../contexts/empresaContext';
import { createLancamento } from '../services/lancamentos';

interface LancamentoModalProps {
  visible: boolean;
  onClose: () => void;
  onSucesso: () => void;
}

export default function LancamentoModal({ visible, onClose, onSucesso }: LancamentoModalProps) {
  const { empresa, categorias } = useEmpresa();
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
    if (!empresa) return;
    const valorNum = parseFloat(valor.replace(',', '.'));

    if (!valorNum || !descricao || !categoriaId) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    try {
      setSalvando(true);
      await createLancamento({
        tipo,
        origem,
        valor: valorNum,
        descricao,
        data: new Date().toISOString(),
        empresaId: empresa.id,
        categoriaId,
      });
      resetForm();
      onClose();
      onSucesso();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o lançamento.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="bg-white rounded-t-3xl px-6 pt-2 pb-8 max-h-[85%]">
            <View className="w-9 h-1 bg-gray-200 rounded-full self-center mb-5" />
            <Text className="text-lg font-black text-gray-900 mb-5">Novo lançamento</Text>

            <ScrollView showsVerticalScrollIndicator={false}>

              {/* TIPO */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Tipo</Text>
              <View className="flex-row bg-gray-100 rounded-xl p-1 mb-4 gap-1">
                <TouchableOpacity
                  onPress={() => { setTipo('RECEITA'); setCategoriaId(null); }}
                  className={`flex-1 py-2.5 rounded-lg items-center ${tipo === 'RECEITA' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${tipo === 'RECEITA' ? 'text-gray-900' : 'text-gray-400'}`}>
                    ↑ Entrada
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => { setTipo('DESPESA'); setCategoriaId(null); }}
                  className={`flex-1 py-2.5 rounded-lg items-center ${tipo === 'DESPESA' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${tipo === 'DESPESA' ? 'text-gray-900' : 'text-gray-400'}`}>
                    ↓ Saída
                  </Text>
                </TouchableOpacity>
              </View>

              {/* VALOR */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Valor</Text>
              <TextInput
                className="bg-gray-100 rounded-xl px-4 py-3.5 text-xl font-black text-gray-900 mb-4"
                placeholder="R$ 0,00"
                placeholderTextColor="#b8b3ac"
                keyboardType="decimal-pad"
                value={valor}
                onChangeText={setValor}
              />

              {/* DESCRIÇÃO */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Descrição</Text>
              <TextInput
                className="bg-gray-100 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-900 mb-4"
                placeholder="Ex: Serviço prestado"
                placeholderTextColor="#b8b3ac"
                value={descricao}
                onChangeText={setDescricao}
              />

              {/* CATEGORIA */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Categoria</Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {categoriasFiltradas.length === 0 ? (
                  <Text className="text-xs text-gray-400">Nenhuma categoria disponível para esse tipo.</Text>
                ) : (
                  categoriasFiltradas.map(cat => (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setCategoriaId(cat.id)}
                      className={`px-4 py-2 rounded-xl border ${
                        categoriaId === cat.id ? 'bg-gray-900 border-gray-900' : 'bg-white border-gray-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${
                        categoriaId === cat.id ? 'text-white' : 'text-gray-500'
                      }`}>
                        {cat.nome}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>

              {/* ORIGEM */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Isso é para...</Text>
              <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6 gap-1">
                <TouchableOpacity
                  onPress={() => setOrigem('PJ')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${origem === 'PJ' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${origem === 'PJ' ? 'text-blue-600' : 'text-gray-400'}`}>
                    🏢 Meu negócio
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('PF')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${origem === 'PF' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${origem === 'PF' ? 'text-amber-600' : 'text-gray-400'}`}>
                    👤 Uso pessoal
                  </Text>
                </TouchableOpacity>
              </View>

              {/* BOTÕES */}
              <TouchableOpacity
                onPress={handleSalvar}
                disabled={salvando}
                className="bg-gray-900 rounded-2xl py-4 items-center mb-2"
                style={{ opacity: salvando ? 0.6 : 1 }}
              >
                <Text className="text-white font-black text-base">
                  {salvando ? 'Salvando...' : 'Salvar lançamento'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} className="items-center py-2">
                <Text className="text-gray-400 text-sm font-semibold">Cancelar</Text>
              </TouchableOpacity>

            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}