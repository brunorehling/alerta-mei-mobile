import Feather from '@expo/vector-icons/Feather'
import { router } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { Band, PrimaryButton, Sign, StateChip, type Tone } from '../../components/am'
import CategoriaModal from '../../components/categoriaModal'
import { Font, FontSize, LIMITE_MEI, Radius, Spacing } from '../../constants/theme'
import { useAssinatura } from '../../contexts/AssinaturaContext'
import { useAuth } from '../../contexts/AuthContext'
import { useEmpresa } from '../../contexts/empresaContext'
import { createThemedStyles, useColors } from '../../hooks/use-app-theme'
import { mensagemDeErro } from '../../services/api'
import type { AssinaturaStatus } from '../../services/assinatura'
import { logout } from '../../services/auth'
import { fmtInt } from '../../utils/format'

const dataBR = (iso: string) => new Date(iso).toLocaleDateString('pt-BR')

const descreverPlano = (a: AssinaturaStatus) => {
  switch (a.status) {
    case 'TRIAL':
      return a.trialExpired ? 'Teste encerrado' : `Teste · ${a.daysRemaining} ${a.daysRemaining === 1 ? 'dia' : 'dias'}`
    case 'PENDING':
      return 'Aguardando pagamento'
    case 'ACTIVE':
      return a.subscriptionEnd ? `Ativo até ${dataBR(a.subscriptionEnd)}` : 'Ativo'
    case 'CANCELED':
      return 'Cancelado'
    default:
      return 'Somente leitura'
  }
}

const tomPlano = (a: AssinaturaStatus): Tone =>
  a.readOnly ? 'vermelha' : a.status === 'ACTIVE' ? 'verde' : 'amarela'

function ConfigRow({
  label, value, danger = false, ultimo = false, onPress, children,
}: {
  label: string
  value?: string
  danger?: boolean
  ultimo?: boolean
  onPress?: () => void
  children?: ReactNode
}) {
  const s = useStyles()
  const c = useColors()
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [s.row, ultimo && s.rowUltimo, pressed && { backgroundColor: c.track }]}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <Text style={[s.rowLabel, danger && s.danger]}>{label}</Text>
      <View style={s.rowDireita}>
        {children}
        {value ? <Text style={s.rowValor} numberOfLines={1}>{value}</Text> : null}
        {onPress && !danger ? <Feather name="chevron-right" size={18} color={c.faint} /> : null}
      </View>
    </Pressable>
  )
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  const s = useStyles()
  return (
    <View style={s.grupo}>
      <Sign style={s.grupoTitulo}>{titulo}</Sign>
      <View style={s.lista}>{children}</View>
    </View>
  )
}

export default function Configuracoes() {
  const { user, refetchUser } = useAuth()
  const { assinatura, assinar } = useAssinatura()
  const [abrindoCheckout, setAbrindoCheckout] = useState(false)
  const { empresa, categorias, refetchCategorias, atualizarEmpresa } = useEmpresa()
  const [atividade, setAtividade] = useState(empresa?.atividade ?? '')
  const [editando, setEditando] = useState(false)
  const [modalCategoriaAberta, setModalCategoriaAberta] = useState(false)
  const s = useStyles()
  const c = useColors()

  const [salvandoAtividade, setSalvandoAtividade] = useState(false)

  const salvarAtividade = async () => {
    setSalvandoAtividade(true)
    try {
      await atualizarEmpresa({ atividade: atividade.trim() })
      setEditando(false)
      Alert.alert('Salvo', 'Ramo de atividade atualizado.')
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível salvar. Tente novamente.'))
    } finally {
      setSalvandoAtividade(false)
    }
  }

  const iniciarAssinatura = async () => {
    setAbrindoCheckout(true)
    await assinar()
    setAbrindoCheckout(false)
  }

  const confirmarLogout = () => {
    Alert.alert('Sair', 'Deseja sair da conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        // Limpa a sessão; com o usuário nulo, o layout raiz leva para o login
        onPress: async () => {
          await logout()
          await refetchUser()
        },
      },
    ])
  }

  const iniciais = (user?.nome ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join('')

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Band title="Ajustes" />

      <View style={s.perfil}>
        <View style={s.avatar}>
          <Text style={s.avatarTexto}>{iniciais || '–'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.perfilNome} numberOfLines={1}>{user?.nome ?? ''}</Text>
          {user?.email ? <Text style={s.perfilEmail} numberOfLines={1}>{user.email}</Text> : null}
        </View>
      </View>

      <Grupo titulo="Empresa">
        <ConfigRow label="CNPJ" value={empresa?.cnpj} />
        <ConfigRow
          label="Ramo de atividade"
          value={editando ? undefined : atividade}
          onPress={editando ? undefined : () => setEditando(true)}
          ultimo={!editando}
        />
        {editando && (
          <View style={s.edicao}>
            <TextInput
              style={s.input}
              value={atividade}
              onChangeText={setAtividade}
              placeholder="Descreva a atividade"
              placeholderTextColor={c.faint}
              autoFocus
            />
            <PrimaryButton label="Salvar" onPress={salvarAtividade} loading={salvandoAtividade} />
          </View>
        )}
      </Grupo>

      <Grupo titulo="Financeiro">
        <ConfigRow label="Limite MEI" value={`R$ ${fmtInt(LIMITE_MEI)}`} />
        <ConfigRow label="Tributação" value={empresa?.tipoTributacao} />
        <ConfigRow
          label="Categorias"
          value={String(categorias.length)}
          onPress={() => setModalCategoriaAberta(true)}
        />
        <ConfigRow
          label="Contas bancárias"
          value="Open Finance"
          onPress={() => router.push('/open-finance')}
          ultimo
        />
      </Grupo>

      {assinatura && (
        <Grupo titulo="Assinatura">
          <ConfigRow label="Plano" ultimo={!assinatura.canSubscribe}>
            <StateChip tone={tomPlano(assinatura)} label={descreverPlano(assinatura)} />
          </ConfigRow>
          {assinatura.canSubscribe && (
            <ConfigRow
              label={abrindoCheckout ? 'Abrindo pagamento…' : 'Assinar'}
              value={`R$ ${Number(assinatura.valorMensal).toFixed(2).replace('.', ',')}/mês`}
              onPress={abrindoCheckout ? undefined : iniciarAssinatura}
              ultimo
            />
          )}
        </Grupo>
      )}

      <Grupo titulo="App">
        <ConfigRow
          label="Notificações"
          value="Ativadas"
          onPress={() => Alert.alert('Notificações', 'Em breve: configurar notificações')}
        />
        <ConfigRow label="Sair da conta" danger onPress={confirmarLogout} ultimo />
      </Grupo>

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

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: Spacing.xxl },

  perfil: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: Spacing.screenX,
    backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: c.azul, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontFamily: Font.display, fontSize: 22, color: c.onColor },
  perfilNome: { fontFamily: Font.bold, fontSize: FontSize.xl, color: c.text },
  perfilEmail: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, marginTop: 2 },

  grupo: { marginTop: 26 },
  grupoTitulo: { paddingHorizontal: Spacing.screenX, marginBottom: Spacing.sm, color: c.muted, fontSize: 13 },
  lista: { backgroundColor: c.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.rule },

  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md, minHeight: 52,
    paddingHorizontal: Spacing.screenX, borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  rowUltimo: { borderBottomWidth: 0 },
  rowLabel: { fontFamily: Font.regular, fontSize: FontSize.base, color: c.text },
  rowDireita: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  rowValor: { flexShrink: 1, fontFamily: Font.regular, fontSize: FontSize.base, color: c.muted },
  danger: { fontFamily: Font.semibold, color: c.vermelhaTxt },

  edicao: { gap: Spacing.sm, padding: Spacing.screenX, paddingTop: 0 },
  input: {
    height: 48, borderWidth: 1, borderColor: c.rule, borderRadius: Radius.input, paddingHorizontal: 14,
    backgroundColor: c.surface, fontFamily: Font.regular, fontSize: FontSize.base, color: c.text,
  },
}))
