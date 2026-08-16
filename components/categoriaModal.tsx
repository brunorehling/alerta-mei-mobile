import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createCategoria } from '../services/categorias';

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
      <View className="flex-1 bg-black/50 justify-end">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="bg-white rounded-t-3xl px-6 pt-2 pb-8 max-h-[85%]">
            <View className="w-9 h-1 bg-gray-200 rounded-full self-center mb-5" />
            <Text className="text-lg font-black text-gray-900 mb-5">Nova categoria</Text>

            <ScrollView showsVerticalScrollIndicator={false}>

              {/* NOME */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Nome</Text>
              <TextInput
                className="bg-gray-100 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-900 mb-4"
                placeholder="Ex: Combustível"
                placeholderTextColor="#b8b3ac"
                value={nome}
                onChangeText={setNome}
              />

              {/* TIPO */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Tipo</Text>
              <View className="flex-row bg-gray-100 rounded-xl p-1 mb-4 gap-1">
                <TouchableOpacity
                  onPress={() => setTipo('RECEITA')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${tipo === 'RECEITA' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${tipo === 'RECEITA' ? 'text-gray-900' : 'text-gray-400'}`}>
                    ↑ Receita
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setTipo('DESPESA')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${tipo === 'DESPESA' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${tipo === 'DESPESA' ? 'text-gray-900' : 'text-gray-400'}`}>
                    ↓ Despesa
                  </Text>
                </TouchableOpacity>
              </View>

              {/* ORIGEM */}
              <Text className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Se aplica a</Text>
              <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6 gap-1">
                <TouchableOpacity
                  onPress={() => setOrigem('PJ')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${origem === 'PJ' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${origem === 'PJ' ? 'text-blue-600' : 'text-gray-400'}`}>
                    🏢 PJ
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('PF')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${origem === 'PF' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${origem === 'PF' ? 'text-amber-600' : 'text-gray-400'}`}>
                    👤 PF
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOrigem('AMBOS')}
                  className={`flex-1 py-2.5 rounded-lg items-center ${origem === 'AMBOS' ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text className={`text-sm font-bold ${origem === 'AMBOS' ? 'text-purple-600' : 'text-gray-400'}`}>
                    ⚡ Ambos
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
                  {salvando ? 'Salvando...' : 'Salvar categoria'}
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