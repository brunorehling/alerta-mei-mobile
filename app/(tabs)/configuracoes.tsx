import { useState } from 'react'
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import CategoriaModal from '../../components/categoriaModal'
import { FontSize, FontWeight, Palette, Radius, Spacing } from '../../constants/theme'
import { useAuth } from '../../contexts/AuthContext'
import { useEmpresa } from '../../contexts/empresaContext'

function ConfigRow({
  label, value, danger = false, ultimo = false, onPress,
}: {
  label: string
  value?: string
  danger?: boolean
  ultimo?: boolean
  onPress?: () => void
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[styles.row, ultimo && styles.rowUltimo]}
    >
      <Text style={[styles.rowLabel, danger && { color: Palette.red }]}>{label}</Text>
      {value && (
        <Text style={[styles.rowValor, danger && { color: Palette.red }]} numberOfLines={1}>
          {value}
        </Text>
      )}
    </TouchableOpacity>
  )
}

export default function Configuracoes() {
  const { user } = useAuth()
  const { empresa, categorias, refetchCategorias } = useEmpresa()
  const [atividade, setAtividade] = useState(empresa?.atividade ?? '')
  const [editando, setEditando] = useState(false)
  const [modalCategoriaAberta, setModalCategoriaAberta] = useState(false)
  const insets = useSafeAreaInsets()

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
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.screenTop }]}
    >

      <Text style={styles.titulo}>Ajustes</Text>

      <View style={styles.perfil}>
        <Text style={styles.perfilNome}>{user?.nome ?? ''}</Text>
        {user?.email ? <Text style={styles.perfilEmail}>{user.email}</Text> : null}
      </View>

      <View style={styles.sec}>
        <Text style={styles.secTitulo}>Empresa</Text>
        <ConfigRow label="CNPJ" value={empresa?.cnpj} />
        <ConfigRow
          label="Ramo de atividade"
          value={editando ? undefined : `${atividade} ›`}
          onPress={() => setEditando(true)}
          ultimo={!editando}
        />
        {editando && (
          <View style={styles.edicao}>
            <TextInput
              style={styles.input}
              value={atividade}
              onChangeText={setAtividade}
              placeholder="Descreva a atividade"
              placeholderTextColor={Palette.faint}
              autoFocus
            />
            <TouchableOpacity onPress={salvarAtividade} style={styles.salvar}>
              <Text style={styles.salvarTexto}>Salvar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.sec}>
        <Text style={styles.secTitulo}>Financeiro</Text>
        <ConfigRow label="Limite MEI" value="R$ 81.000" />
        <ConfigRow label="Tipo de tributação" value={empresa?.tipoTributacao} />
        <ConfigRow
          label="Categorias"
          value={`${categorias.length} ›`}
          onPress={() => setModalCategoriaAberta(true)}
          ultimo
        />
      </View>

      <View style={styles.sec}>
        <Text style={styles.secTitulo}>App</Text>
        <ConfigRow
          label="Notificações"
          value="Ativadas ›"
          onPress={() => Alert.alert('Notificações', 'Em breve: configurar notificações')}
        />
        <ConfigRow label="Sair da conta" value="›" danger onPress={confirmarLogout} ultimo />
      </View>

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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  content: {
    paddingHorizontal: Spacing.screenX,
    paddingBottom: Spacing.xxl,
  },
  titulo: {
    color: Palette.text,
    fontSize: FontSize.title,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xl,
  },
  perfil: {
    marginBottom: Spacing.sm,
  },
  perfilNome: {
    color: Palette.text,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.medium,
  },
  perfilEmail: {
    color: Palette.muted,
    fontSize: FontSize.small,
    marginTop: Spacing.xxs,
  },
  sec: {
    marginTop: Spacing.xxl,
  },
  secTitulo: {
    color: Palette.muted,
    fontSize: FontSize.label,
    fontWeight: FontWeight.regular,
    marginBottom: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
  },
  rowUltimo: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    color: Palette.text,
    fontSize: FontSize.base,
  },
  rowValor: {
    flexShrink: 1,
    color: Palette.muted,
    fontSize: FontSize.body,
  },
  edicao: {
    gap: Spacing.sm,
    paddingBottom: Spacing.row,
  },
  input: {
    color: Palette.text,
    fontSize: FontSize.body,
    borderWidth: 1,
    borderColor: Palette.hairline,
    borderRadius: Radius.button,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  salvar: {
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.greenBorder,
    borderRadius: Radius.button,
    alignItems: 'center',
  },
  salvarTexto: {
    color: Palette.green,
    fontSize: FontSize.body,
  },
})
