import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Modal, ScrollView, Text, View } from 'react-native'
import { PluggyConnect } from 'react-native-pluggy-connect'
import { Band, BandAction, ErroCarga, Notice, PrimaryButton, Sign, StateChip, TextButton, type Tone } from '../components/am'
import { Font, FontSize, Radius, Spacing } from '../constants/theme'
import { useEmpresa } from '../contexts/empresaContext'
import { useColorScheme } from '../hooks/use-color-scheme'
import { createThemedStyles, useColors } from '../hooks/use-app-theme'
import { mensagemDeErro } from '../services/api'
import { avisarLancamentosMudaram } from '../services/eventos'
import {
  criarConexao,
  getConexoes,
  getConnectToken,
  removerConexao,
  sincronizarConexao,
  type ConexaoPluggy,
} from '../services/openFinance'

const resumoSincronizacao = (importadas: number) =>
  importadas > 0
    ? `${importadas} ${importadas === 1 ? 'lançamento importado' : 'lançamentos importados'}.`
    : 'Nenhuma transação nova.'

const dataHora = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function textoConexao(c: ConexaoPluggy) {
  if (c.precisaReconectar) return c.erro || 'O banco pediu uma nova autorização. Toque em Reconectar.'
  if (c.pluggyStatus === 'UPDATING') return 'O banco ainda está enviando os dados. Sincronize de novo em instantes.'
  if (c.ultimaSincronizacao) return `Última sincronização: ${dataHora(c.ultimaSincronizacao)}`
  return 'Ainda não sincronizada'
}

function seloConexao(c: ConexaoPluggy): { tone: Tone; label: string } {
  if (c.precisaReconectar) return { tone: 'vermelha', label: 'Reconectar' }
  if (c.pluggyStatus === 'UPDATING') return { tone: 'amarela', label: 'Atualizando' }
  return { tone: 'verde', label: 'Conectada' }
}

interface Widget {
  connectToken: string
  updateItem?: string
}

export default function OpenFinance() {
  const { empresa } = useEmpresa()
  const escuro = useColorScheme() === 'dark'
  const s = useStyles()
  const c = useColors()

  const [conexoes, setConexoes] = useState<ConexaoPluggy[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(false)
  const [widget, setWidget] = useState<Widget | null>(null)
  const [abrindo, setAbrindo] = useState(false)
  const [importando, setImportando] = useState(false)
  const [processando, setProcessando] = useState<number | null>(null)
  const [aviso, setAviso] = useState<{ tone: 'verde' | 'vermelha'; texto: string } | null>(null)

  const carregar = () => {
    if (!empresa) return
    getConexoes(empresa.id)
      .then(lista => {
        setConexoes(lista)
        setErroCarga(false)
      })
      .catch(() => setErroCarga(true))
      .finally(() => setCarregando(false))
  }

  useEffect(carregar, [empresa])

  const conectar = async (conexao?: ConexaoPluggy) => {
    if (!empresa) return
    setAviso(null)
    setAbrindo(true)
    try {
      const connectToken = await getConnectToken(empresa.id, conexao?.itemId)
      setWidget({ connectToken, updateItem: conexao?.itemId })
    } catch (err) {
      setAviso({ tone: 'vermelha', texto: mensagemDeErro(err, 'Não foi possível abrir a conexão com o banco.') })
    } finally {
      setAbrindo(false)
    }
  }

  // O widget avisa o sucesso e continua aberto na tela de confirmação; a importação começa na hora
  const aoConectar = async (itemId: string) => {
    if (!empresa) return
    setImportando(true)
    try {
      const res = await criarConexao(empresa.id, itemId)
      setAviso({ tone: 'verde', texto: `${res.conexao.instituicao} conectado. ${resumoSincronizacao(res.importadas)}` })
      if (res.importadas > 0) avisarLancamentosMudaram()
      carregar()
    } catch (err) {
      setAviso({ tone: 'vermelha', texto: mensagemDeErro(err, 'Não foi possível salvar a conexão.') })
    } finally {
      setImportando(false)
    }
  }

  const sincronizar = async (conexao: ConexaoPluggy) => {
    setAviso(null)
    setProcessando(conexao.id)
    try {
      const res = await sincronizarConexao(conexao.id)
      setAviso(res.conexao.precisaReconectar
        ? { tone: 'vermelha', texto: `${conexao.instituicao} precisa ser reconectado.` }
        : { tone: 'verde', texto: resumoSincronizacao(res.importadas) })
      if (res.importadas > 0) avisarLancamentosMudaram()
      carregar()
    } catch (err) {
      setAviso({ tone: 'vermelha', texto: mensagemDeErro(err, 'Não foi possível sincronizar.') })
    } finally {
      setProcessando(null)
    }
  }

  const remover = (conexao: ConexaoPluggy) => {
    Alert.alert(
      'Remover banco',
      `Remover ${conexao.instituicao}? Os lançamentos já importados continuam no app.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            setAviso(null)
            setProcessando(conexao.id)
            try {
              await removerConexao(conexao.id)
              setAviso({ tone: 'verde', texto: 'Conexão removida.' })
              carregar()
            } catch (err) {
              setAviso({ tone: 'vermelha', texto: mensagemDeErro(err, 'Não foi possível remover a conexão.') })
            } finally {
              setProcessando(null)
            }
          },
        },
      ],
    )
  }

  return (
    <View style={s.screen}>
      <Band title="Open Finance" right={<BandAction label="Voltar" onPress={() => router.back()} />} />

      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.descricao}>
          Conecte a conta do banco e as movimentações viram lançamentos automaticamente.
        </Text>

        <View style={s.sandbox}>
          <Text style={s.sandboxTexto}>
            Ambiente de testes da Pluggy: escolha <Text style={s.forte}>Pluggy Bank</Text> e entre com usuário{' '}
            <Text style={s.mono}>user-ok</Text> e senha <Text style={s.mono}>password-ok</Text>.
          </Text>
        </View>

        <PrimaryButton
          label="Conectar banco"
          onPress={() => conectar()}
          loading={abrindo}
          disabled={importando || !empresa}
          style={{ marginTop: Spacing.lg }}
        />

        {importando && (
          <View style={s.importando}>
            <ActivityIndicator size="small" color={c.muted} />
            <Text style={s.nota}>Importando transações do banco…</Text>
          </View>
        )}

        {aviso && (
          <View style={{ marginTop: Spacing.lg }}>
            <Notice tone={aviso.tone}>
              <Text style={s.avisoTexto}>{aviso.texto}</Text>
            </Notice>
          </View>
        )}

        <Sign style={s.secao}>Bancos conectados</Sign>

        {carregando ? (
          <ActivityIndicator color={c.muted} style={{ marginTop: Spacing.lg }} />
        ) : erroCarga ? (
          <View style={{ marginHorizontal: -Spacing.screenX }}>
            <ErroCarga onTentar={carregar} mensagem="Não foi possível carregar os bancos conectados." />
          </View>
        ) : conexoes.length === 0 ? (
          <Text style={s.nota}>Nenhum banco conectado.</Text>
        ) : (
          conexoes.map(conexao => {
            const ocupado = processando === conexao.id
            const selo = seloConexao(conexao)
            return (
              <View key={conexao.id} style={s.card}>
                <View style={s.cardTopo}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.instituicao} numberOfLines={1}>{conexao.instituicao}</Text>
                    <Text style={s.nota}>Conta corrente · Pluggy</Text>
                  </View>
                  <StateChip tone={selo.tone} label={selo.label} />
                </View>
                <Text style={[s.nota, conexao.precisaReconectar && { color: c.vermelhaTxt }]}>
                  {textoConexao(conexao)}
                </Text>
                <View style={s.acoes}>
                  {ocupado ? (
                    <ActivityIndicator size="small" color={c.muted} />
                  ) : (
                    <>
                      {conexao.precisaReconectar ? (
                        <TextButton label="Reconectar" onPress={() => conectar(conexao)} />
                      ) : (
                        <TextButton label="Sincronizar" onPress={() => sincronizar(conexao)} />
                      )}
                      <TextButton label="Remover" tone="muted" onPress={() => remover(conexao)} />
                    </>
                  )}
                </View>
              </View>
            )
          })
        )}
      </ScrollView>

      <Modal visible={widget !== null} animationType="slide" onRequestClose={() => setWidget(null)}>
        {widget && (
          <PluggyConnect
            connectToken={widget.connectToken}
            updateItem={widget.updateItem}
            includeSandbox
            language="pt"
            theme={escuro ? 'dark' : 'light'}
            onSuccess={({ item }) => aoConectar(item.id)}
            onError={({ message }) => {
              setAviso({ tone: 'vermelha', texto: message || 'Não foi possível conectar ao banco.' })
            }}
            onClose={() => setWidget(null)}
          />
        )}
      </Modal>
    </View>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { padding: Spacing.screenX, paddingBottom: Spacing.xxl },
  descricao: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.text2, lineHeight: 20 },
  sandbox: {
    marginTop: Spacing.lg, padding: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: c.ruleStrong,
    borderRadius: Radius.input,
  },
  sandboxTexto: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, lineHeight: 19 },
  forte: { fontFamily: Font.semibold, color: c.text },
  mono: { fontFamily: 'monospace', color: c.text },
  importando: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.lg },
  avisoTexto: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.text },
  secao: { marginTop: Spacing.section, marginBottom: Spacing.sm },
  nota: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted },
  card: {
    backgroundColor: c.surface, borderWidth: 1, borderColor: c.rule, borderRadius: Radius.input,
    padding: 14, gap: Spacing.sm, marginTop: Spacing.sm,
  },
  cardTopo: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  instituicao: { fontFamily: Font.semibold, fontSize: FontSize.body, color: c.text },
  acoes: { flexDirection: 'row', gap: Spacing.xl, minHeight: 40, alignItems: 'center' },
}))
