import { useState } from 'react'
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import CategoriaModal from '../../components/categoriaModal'
import { useAuth } from '../../contexts/AuthContext'
import { useEmpresa } from '../../contexts/empresaContext'

function ConfigRow({
  icon, iconBg, label, value, danger = false, onPress,
}: {
  icon: string
  iconBg: string
  label: string
  value?: string
  danger?: boolean
  onPress?: () => void
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center justify-between px-4 py-3.5 border-b border-gray-50"
      style={{ borderBottomWidth: 0 }}
    >
      <View className="flex-row items-center gap-3">
        <View className={`w-9 h-9 rounded-xl items-center justify-center ${iconBg}`}>
          <Text className="text-base">{icon}</Text>
        </View>
        <Text className={`text-sm font-bold ${danger ? 'text-red-500' : 'text-gray-900'}`}>
          {label}
        </Text>
      </View>
      {value && <Text className="text-xs text-gray-400 font-semibold">{value}</Text>}
    </TouchableOpacity>
  )
}

export default function Configuracoes() {
  const { user } = useAuth()
  const { empresa, categorias, refetchCategorias } = useEmpresa()
  const [atividade, setAtividade] = useState(empresa?.atividade ?? '')
  const [editando, setEditando] = useState(false)
  const [modalCategoriaAberta, setModalCategoriaAberta] = useState(false)

  const salvarAtividade = () => {
    setEditando(false)
    Alert.alert('Salvo', 'Ramo de atividade atualizado com sucesso!')
  }

  const confirmarLogout = () => {
    Alert.alert('Sair', 'Deseja sair da conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => {} },
    ])
  }

  return (
    <ScrollView className="flex-1 bg-gray-100">

      <View className="bg-[#1a1814] px-6 pt-14 pb-9">
        <Text className="text-white text-2xl font-black">Configurações</Text>
      </View>

      <Text className="text-xs font-black uppercase tracking-widest text-gray-400 px-5 mt-4 mb-2">
        Minha conta
      </Text>
      <View className="bg-white rounded-3xl mx-4 shadow-sm overflow-hidden">
        <View className="border-b border-gray-50">
          <ConfigRow icon="👤" iconBg="bg-blue-50" label={user?.nome ?? ''} />
        </View>
        <View className="border-b border-gray-50">
          <ConfigRow icon="🏢" iconBg="bg-green-50" label="CNPJ" value={empresa?.cnpj} />
        </View>
        <View>
          <ConfigRow
            icon="⚙️"
            iconBg="bg-amber-50"
            label="Ramo de atividade"
            value={editando ? undefined : `${atividade} →`}
            onPress={() => setEditando(true)}
          />
          {editando && (
            <View className="px-4 pb-4 gap-2">
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-900"
                value={atividade}
                onChangeText={setAtividade}
                placeholder="Descreva a atividade"
                autoFocus
              />
              <TouchableOpacity onPress={salvarAtividade} className="bg-emerald-600 rounded-xl py-2.5 items-center">
                <Text className="text-white font-black text-xs">Salvar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <Text className="text-xs font-black uppercase tracking-widest text-gray-400 px-5 mt-6 mb-2">
        Financeiro
      </Text>
      <View className="bg-white rounded-3xl mx-4 shadow-sm overflow-hidden">
        <View className="border-b border-gray-50">
          <ConfigRow icon="📊" iconBg="bg-red-50" label="Limite MEI" value="R$ 81.000" />
        </View>
        <View className="border-b border-gray-50">
          <ConfigRow icon="🏷️" iconBg="bg-blue-50" label="Tipo de tributação" value={empresa?.tipoTributacao} />
        </View>
        <View>
          <ConfigRow
            icon="📁"
            iconBg="bg-purple-50"
            label="Categorias"
            value={`${categorias.length} categorias →`}
            onPress={() => setModalCategoriaAberta(true)}
          />
        </View>
      </View>

      <Text className="text-xs font-black uppercase tracking-widest text-gray-400 px-5 mt-6 mb-2">
        App
      </Text>
      <View className="bg-white rounded-3xl mx-4 shadow-sm overflow-hidden">
        <View className="border-b border-gray-50">
          <ConfigRow
            icon="🔔"
            iconBg="bg-gray-100"
            label="Notificações"
            value="Ativadas →"
            onPress={() => Alert.alert('Notificações', 'Em breve: configurar notificações')}
          />
        </View>
        <View>
          <ConfigRow icon="🚪" iconBg="bg-red-50" label="Sair da conta" danger onPress={confirmarLogout} />
        </View>
      </View>

      <View className="h-10" />

      <CategoriaModal
        visible={modalCategoriaAberta}
        onClose={() => setModalCategoriaAberta(false)}
        onSucesso={async () => {
          await refetchCategorias()
          Alert.alert('Sucesso', 'Categoria criada! Ela já está disponível nos lançamentos.')
        }}
      />

    </ScrollView>
  )
}