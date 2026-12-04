import Feather from '@expo/vector-icons/Feather'
import { router } from 'expo-router'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import {
  Band, ChoiceChips, ErroCarga, Field, PrimaryButton, Segmented, Sign, Skeleton, StateChip, TextButton, type Tone,
} from '../../components/am'
import CategoriaModal from '../../components/categoriaModal'
import { Font, FontSize, LIMITE_MEI, Radius, Spacing } from '../../constants/theme'
import { useAssinatura } from '../../contexts/AssinaturaContext'
import { useAuth } from '../../contexts/AuthContext'
import { useEmpresa } from '../../contexts/empresaContext'
import { createThemedStyles, useColors } from '../../hooks/use-app-theme'
import { useAlturaTeclado } from '../../hooks/use-teclado'
import { getPreferenciasAlerta, updatePreferenciasAlerta, type PreferenciasAlerta } from '../../services/alertas'
import { mensagemDeErro } from '../../services/api'
import type { AssinaturaStatus } from '../../services/assinatura'
import { excluirConta, logout } from '../../services/auth'
import { deleteCategoria } from '../../services/categorias'
import { fmtInt } from '../../utils/format'
import { cnpjValido, formatarCNPJ, mascaraCNPJ } from '../../utils/cnpj'

type Aba = 'empresa' | 'categorias' | 'alertas' | 'conta'
type Filtro = 'TODOS' | 'RECEITA' | 'DESPESA'

const ABAS: { id: Aba; label: string }[] = [
  { id: 'empresa', label: 'Empresa' },
  { id: 'categorias', label: 'Categorias' },
  { id: 'alertas', label: 'Alertas' },
  { id: 'conta', label: 'Conta' },
]

const TRIBUTACAO: Record<string, string> = {
  COMERCIO: 'Comércio',
  INDUSTRIA: 'Indústria',
  SERVICO: 'Serviço',
  COMERCIO_SERVICO: 'Comércio e serviço',
}

const fmtData = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

const descreverPlano = (a: AssinaturaStatus) => {
  switch (a.status) {
    case 'TRIAL':
      return a.trialExpired ? 'Teste encerrado' : 'Período de teste'
    case 'PENDING':
      return 'Pagamento pendente'
    case 'ACTIVE':
      return 'Ativo'
    case 'CANCELED':
      return 'Cancelado'
    default:
      return 'Somente leitura'
  }
}

const tomPlano = (a: AssinaturaStatus): Tone =>
  a.readOnly ? 'vermelha' : a.status === 'ACTIVE' ? 'verde' : 'amarela'

/* ---------- blocos de layout ---------- */

/** Título e explicação de cada aba, como a coluna da esquerda do web. */
function Intro({ titulo, texto }: { titulo: string; texto: string }) {
  const s = useStyles()
  return (
    <View style={s.intro}>
      <Text style={s.introTitulo}>{titulo}</Text>
      <Text style={s.introTexto}>{texto}</Text>
    </View>
  )
}

function Cartao({ titulo, children }: { titulo?: string; children: ReactNode }) {
  const s = useStyles()
  return (
    <View style={s.bloco}>
      {titulo ? <Sign style={s.blocoTitulo}>{titulo}</Sign> : null}
      <View style={s.cartao}>{children}</View>
    </View>
  )
}

/** Linha de informação dentro de um cartão. O recuo fica no próprio cartão, não no Pressable. */
function Linha({
  label, valor, descricao, ultimo = false, onPress, direita,
}: {
  label: string
  valor?: string
  descricao?: string
  ultimo?: boolean
  onPress?: () => void
  direita?: ReactNode
}) {
  const s = useStyles()
  const c = useColors()
  const conteudo = (
    <View style={[s.linha, !ultimo && s.linhaDivisor]}>
      <View style={s.linhaTextos}>
        <Text style={s.linhaLabel}>{label}</Text>
        {valor ? <Text style={s.linhaValor} numberOfLines={2}>{valor}</Text> : null}
        {descricao ? <Text style={s.linhaDescricao}>{descricao}</Text> : null}
      </View>
      {direita}
      {onPress ? <Feather name="chevron-right" size={18} color={c.faint} /> : null}
    </View>
  )
  if (!onPress) return conteudo
  return (
    <Pressable onPress={onPress} accessibilityRole="button" android_ripple={{ color: c.track }}>
      {conteudo}
    </Pressable>
  )
}

function Abas({ ativa, onChange }: { ativa: Aba; onChange: (a: Aba) => void }) {
  const s = useStyles()
  return (
    <View style={s.abas} accessibilityRole="tablist">
      {ABAS.map(aba => {
        const on = aba.id === ativa
        return (
          <Pressable
            key={aba.id}
            onPress={() => onChange(aba.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[s.aba, on && s.abaOn]}
          >
            <Text style={[s.abaTexto, on && s.abaTextoOn]} numberOfLines={1}>{aba.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

/* ---------- abas ---------- */

function AbaEmpresa() {
  const { user } = useAuth()
  const { empresa, atualizarEmpresa } = useEmpresa()
  const [atividade, setAtividade] = useState(empresa?.atividade ?? '')
  const [editando, setEditando] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [cnpj, setCnpj] = useState(empresa?.cnpj ? mascaraCNPJ(empresa.cnpj) : '')
  const [editandoCnpj, setEditandoCnpj] = useState(false)
  const [salvandoCnpj, setSalvandoCnpj] = useState(false)
  const [erroCnpj, setErroCnpj] = useState('')
  const s = useStyles()
  const c = useColors()

  // Vazio remove o CNPJ: ele é opcional e só serve para copiar no PGMEI
  const salvarCnpj = async () => {
    if (cnpj && !cnpjValido(cnpj)) {
      setErroCnpj('CNPJ inválido')
      return
    }
    setSalvandoCnpj(true)
    try {
      await atualizarEmpresa({ cnpj: cnpj || null })
      setEditandoCnpj(false)
      Alert.alert('Salvo', cnpj ? 'CNPJ atualizado.' : 'CNPJ removido.')
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível salvar o CNPJ. Tente novamente.'))
    } finally {
      setSalvandoCnpj(false)
    }
  }

  const salvar = async () => {
    setSalvando(true)
    try {
      await atualizarEmpresa({ atividade: atividade.trim() })
      setEditando(false)
      Alert.alert('Salvo', 'Ramo de atividade atualizado.')
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível salvar. Tente novamente.'))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <>
      <Intro
        titulo="Dados da empresa"
        texto="O que aparece nos relatórios e no DRE."
      />

      <Cartao>
        <Linha label="Nome do titular" valor={user?.nome || '—'} />
        {editandoCnpj ? (
          <View style={s.edicao}>
            <Text style={s.linhaLabel}>CNPJ (opcional)</Text>
            <TextInput
              style={[s.input, erroCnpj ? { borderColor: c.vermelha } : null]}
              value={cnpj}
              onChangeText={t => { setCnpj(mascaraCNPJ(t)); setErroCnpj('') }}
              placeholder="00.000.000/0000-00"
              placeholderTextColor={c.faint}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
            />
            <Text style={erroCnpj ? s.erroCnpj : s.linhaDescricao}>
              {erroCnpj || 'Só para copiar na hora de gerar o DAS. Apague para remover.'}
            </Text>
            <PrimaryButton label="Salvar" onPress={salvarCnpj} loading={salvandoCnpj} />
            <TextButton
              label="Cancelar"
              tone="muted"
              onPress={() => {
                setCnpj(empresa?.cnpj ? mascaraCNPJ(empresa.cnpj) : '')
                setErroCnpj('')
                setEditandoCnpj(false)
              }}
            />
          </View>
        ) : (
          <Linha
            label="CNPJ"
            valor={empresa?.cnpj ? formatarCNPJ(empresa.cnpj) : 'Toque para preencher (opcional)'}
            onPress={() => {
              // A empresa pode ter carregado depois da tela: parte sempre do CNPJ salvo
              setCnpj(empresa?.cnpj ? mascaraCNPJ(empresa.cnpj) : '')
              setEditandoCnpj(true)
            }}
          />
        )}
        {editando ? (
          <View style={s.edicao}>
            <Text style={s.linhaLabel}>Ramo de atividade</Text>
            <TextInput
              style={s.input}
              value={atividade}
              onChangeText={setAtividade}
              placeholder="Descreva a atividade"
              placeholderTextColor={c.faint}
              autoFocus
            />
            <PrimaryButton label="Salvar" onPress={salvar} loading={salvando} />
            <TextButton
              label="Cancelar"
              tone="muted"
              onPress={() => {
                setAtividade(empresa?.atividade ?? '')
                setEditando(false)
              }}
            />
          </View>
        ) : (
          <Linha
            label="Ramo de atividade"
            valor={empresa?.atividade || 'Toque para preencher'}
            onPress={() => setEditando(true)}
            ultimo
          />
        )}
      </Cartao>

      <Cartao titulo="Financeiro">
        <Linha label="Tributação" valor={empresa ? TRIBUTACAO[empresa.tipoTributacao] ?? empresa.tipoTributacao : '—'} />
        <Linha label="Limite anual do MEI" valor={`R$ ${fmtInt(LIMITE_MEI)}`} />
        <Linha
          label="DAS mensal"
          valor="Gerar guia, marcar como pago e DAS complementar"
          onPress={() => router.push('/das')}
        />
        <Linha
          label="Contas bancárias"
          valor="Conectar via Open Finance"
          onPress={() => router.push('/open-finance')}
          ultimo
        />
      </Cartao>

      {empresa?.updatedAt ? <Text style={s.rodape}>Atualizado em {fmtData(empresa.updatedAt)}</Text> : null}
    </>
  )
}

function AbaCategorias() {
  const { categorias, refetchCategorias } = useEmpresa()
  const [filtro, setFiltro] = useState<Filtro>('TODOS')
  const [modalAberta, setModalAberta] = useState(false)
  const s = useStyles()
  const c = useColors()

  const contagem = (f: Filtro) => (f === 'TODOS' ? categorias.length : categorias.filter(x => x.tipo === f).length)
  const filtradas = filtro === 'TODOS' ? categorias : categorias.filter(x => x.tipo === filtro)

  const corOrigem = (origem: string) => (origem === 'PJ' ? c.azul : origem === 'PF' ? c.lilas : c.faint)

  const remover = (id: number, nome: string) => {
    Alert.alert('Remover categoria', `Remover a categoria "${nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCategoria(id)
            await refetchCategorias()
          } catch (err) {
            Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível remover a categoria.'))
          }
        },
      },
    ])
  }

  return (
    <>
      <Intro
        titulo="Categorias"
        texto="Cada lançamento cai em uma categoria. Marque como PF o que é gasto pessoal, para não misturar com a empresa."
      />

      <View style={s.filtros}>
        <Segmented<Filtro>
          value={filtro}
          onChange={setFiltro}
          options={[
            { label: `Todas ${contagem('TODOS')}`, value: 'TODOS' },
            { label: `Receitas ${contagem('RECEITA')}`, value: 'RECEITA' },
            { label: `Despesas ${contagem('DESPESA')}`, value: 'DESPESA' },
          ]}
        />
      </View>

      <Cartao>
        {filtradas.length === 0 ? (
          <Text style={s.vazio}>Nenhuma categoria cadastrada.</Text>
        ) : (
          filtradas.map((cat, i) => (
            <View key={cat.id} style={[s.linha, i < filtradas.length - 1 && s.linhaDivisor]}>
              <View style={s.linhaTextos}>
                <Text style={s.linhaLabel} numberOfLines={1}>{cat.nome}</Text>
                <View style={s.catMeta}>
                  <Text style={[s.linhaDescricao, cat.tipo === 'RECEITA' && { color: c.verdeTxt }]}>
                    {cat.tipo === 'RECEITA' ? 'Receita' : 'Despesa'}
                  </Text>
                  <Text style={s.linhaDescricao}>·</Text>
                  <View style={[s.catPonto, { backgroundColor: corOrigem(cat.origem) }]} />
                  <Text style={s.linhaDescricao}>{cat.origem === 'AMBOS' ? 'Ambos' : cat.origem}</Text>
                </View>
              </View>
              <Pressable
                onPress={() => remover(cat.id, cat.nome)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remover ${cat.nome}`}
                style={s.remover}
              >
                <Feather name="trash-2" size={18} color={c.muted} />
              </Pressable>
            </View>
          ))
        )}
      </Cartao>

      <View style={s.acao}>
        <PrimaryButton label="Nova categoria" onPress={() => setModalAberta(true)} />
      </View>

      <CategoriaModal
        visible={modalAberta}
        onClose={() => setModalAberta(false)}
        onSucesso={async () => {
          await refetchCategorias()
          Alert.alert('Sucesso', 'Categoria criada! Ela já está disponível nos lançamentos.')
        }}
      />
    </>
  )
}

/** Opções fixas do seletor, mais o valor salvo caso ele tenha vindo de outro lugar (ex.: web). */
const opcoes = (base: number[], atual: number, rotulo: (n: number) => string) =>
  [...new Set([...base, atual])].sort((a, b) => a - b).map(n => ({ value: n, label: rotulo(n) }))

function AlertaItem({
  titulo, texto, ativo, onToggle, ultimo = false, children,
}: {
  titulo: string
  texto: string
  ativo: boolean
  onToggle: (v: boolean) => void
  ultimo?: boolean
  children?: ReactNode
}) {
  const s = useStyles()
  const c = useColors()
  return (
    <View style={!ultimo && s.linhaDivisor}>
      <View style={s.linha}>
        <View style={s.linhaTextos}>
          <Text style={s.linhaLabel}>{titulo}</Text>
          <Text style={s.linhaDescricao}>{texto}</Text>
        </View>
        <Switch
          value={ativo}
          onValueChange={onToggle}
          trackColor={{ false: c.ruleStrong, true: c.text }}
          thumbColor={c.surface}
          accessibilityLabel={titulo}
        />
      </View>
      {ativo && children ? <View style={s.alertaAjuste}>{children}</View> : null}
    </View>
  )
}

function AbaAlertas() {
  const [prefs, setPrefs] = useState<PreferenciasAlerta | null>(null)
  const [erro, setErro] = useState(false)
  const s = useStyles()

  const buscar = useCallback(() => {
    getPreferenciasAlerta().then(setPrefs).catch(() => setErro(true))
  }, [])

  useEffect(buscar, [buscar])

  const tentarDeNovo = () => {
    setErro(false)
    buscar()
  }

  // Aplica na hora e desfaz se o servidor recusar
  const salvar = async (mudanca: Partial<PreferenciasAlerta>) => {
    if (!prefs) return
    const anterior = prefs
    setPrefs({ ...prefs, ...mudanca })
    try {
      setPrefs(await updatePreferenciasAlerta(mudanca))
    } catch (err) {
      setPrefs(anterior)
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível salvar a preferência.'))
    }
  }

  return (
    <>
      <Intro
        titulo="Alertas"
        texto="Escolha o que o AlertaMEI deve avisar. As mudanças valem para os próximos alertas."
      />

      {erro ? (
        <ErroCarga onTentar={tentarDeNovo} mensagem="Não foi possível carregar suas preferências de alerta." />
      ) : !prefs ? (
        <View style={s.bloco}>
          <Skeleton h={320} style={{ borderRadius: Radius.input }} />
        </View>
      ) : (
        <>
          <Cartao titulo="Faturamento">
            <AlertaItem
              titulo="Limite do MEI"
              texto={`Avisar quando o faturamento PJ do ano passar de ${prefs.limiteMeiPercentual}% do limite.`}
              ativo={prefs.limiteMeiAtivo}
              onToggle={v => salvar({ limiteMeiAtivo: v })}
            >
              <Text style={s.ajusteRotulo}>Avisar a partir de</Text>
              <ChoiceChips
                value={prefs.limiteMeiPercentual}
                onChange={v => salvar({ limiteMeiPercentual: v })}
                options={opcoes([50, 70, 80, 90], prefs.limiteMeiPercentual, n => `${n}%`)}
              />
            </AlertaItem>
            <AlertaItem
              titulo="Projeção do ano"
              texto="Avisar quando, no ritmo atual, o ano vai fechar acima de 80% do limite."
              ativo={prefs.projecaoAtivo}
              onToggle={v => salvar({ projecaoAtivo: v })}
              ultimo
            />
          </Cartao>

          <Cartao titulo="Impostos">
            <AlertaItem
              titulo="Guia do DAS"
              texto={`Lembrete ${prefs.dasDiasAntes} ${prefs.dasDiasAntes === 1 ? 'dia' : 'dias'} antes do vencimento (todo dia 20) e o valor estimado do mês.`}
              ativo={prefs.dasAtivo}
              onToggle={v => salvar({ dasAtivo: v })}
              ultimo
            >
              <Text style={s.ajusteRotulo}>Avisar com antecedência de</Text>
              <ChoiceChips
                value={prefs.dasDiasAntes}
                onChange={v => salvar({ dasDiasAntes: v })}
                options={opcoes([3, 5, 7, 10], prefs.dasDiasAntes, n => `${n} ${n === 1 ? 'dia' : 'dias'}`)}
              />
            </AlertaItem>
          </Cartao>

          <Cartao titulo="Gastos">
            <AlertaItem
              titulo="Despesa alta"
              texto={`Avisar sobre despesas acima de R$ ${fmtInt(prefs.despesaAltaValor)}.`}
              ativo={prefs.despesaAltaAtivo}
              onToggle={v => salvar({ despesaAltaAtivo: v })}
            >
              <Text style={s.ajusteRotulo}>Considerar alta acima de</Text>
              <ChoiceChips
                value={prefs.despesaAltaValor}
                onChange={v => salvar({ despesaAltaValor: v })}
                options={opcoes([1000, 2000, 5000, 10000], prefs.despesaAltaValor, n => `R$ ${fmtInt(n)}`)}
              />
            </AlertaItem>
            <AlertaItem
              titulo="Saldo negativo"
              texto="Avisar quando as despesas do ano passarem das receitas."
              ativo={prefs.saldoNegativoAtivo}
              onToggle={v => salvar({ saldoNegativoAtivo: v })}
              ultimo
            />
          </Cartao>

          <Text style={s.rodape}>Os avisos aparecem na aba Alertas e no Início.</Text>
        </>
      )}
    </>
  )
}

function AbaConta() {
  const { user, refetchUser } = useAuth()
  const { assinatura, assinar } = useAssinatura()
  const [abrindoCheckout, setAbrindoCheckout] = useState(false)
  // Exclusão em dois passos: primeiro o aviso, depois a senha
  const [excluindo, setExcluindo] = useState(false)
  const [senhaExclusao, setSenhaExclusao] = useState('')
  const [erroExclusao, setErroExclusao] = useState<string>()
  const [enviandoExclusao, setEnviandoExclusao] = useState(false)
  const s = useStyles()
  const c = useColors()

  const pedirExclusao = () => {
    Alert.alert(
      'Excluir conta',
      'Isso apaga para sempre sua conta, a empresa, os lançamentos, os pagamentos do DAS e as contas bancárias conectadas, e cancela a assinatura. Não dá para desfazer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', style: 'destructive', onPress: () => setExcluindo(true) },
      ],
    )
  }

  const cancelarExclusao = () => {
    setExcluindo(false)
    setSenhaExclusao('')
    setErroExclusao(undefined)
  }

  const confirmarExclusao = async () => {
    if (!senhaExclusao) {
      setErroExclusao('Informe sua senha')
      return
    }
    setErroExclusao(undefined)
    setEnviandoExclusao(true)
    try {
      await excluirConta(senhaExclusao)
    } catch (err) {
      setEnviandoExclusao(false)
      setErroExclusao(mensagemDeErro(err, 'Não foi possível excluir a conta. Tente novamente.'))
      return
    }
    // Armazenamento local já limpo; com o usuário nulo, o layout raiz leva para o login
    Alert.alert('Conta excluída', 'Sua conta e seus dados foram apagados.')
    await refetchUser()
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

  const emTeste = assinatura?.status === 'TRIAL'

  return (
    <>
      <Intro titulo="Conta" texto="Sua assinatura, login e segurança." />

      {assinatura && (
        <Cartao titulo="Assinatura">
          <View style={[s.linha, s.linhaDivisor, s.planoTopo]}>
            <View style={s.linhaTextos}>
              <Text style={s.planoNome}>AlertaMEI</Text>
              <Text style={s.linhaDescricao}>
                <Text style={s.planoValor}>
                  R$ {Number(assinatura.valorMensal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </Text>{' '}
                por mês
              </Text>
            </View>
            <StateChip tone={tomPlano(assinatura)} label={descreverPlano(assinatura)} />
          </View>

          <View style={[s.dados, assinatura.canSubscribe && s.linhaDivisor]}>
            <View style={s.dado}>
              <Text style={s.dadoRotulo}>{emTeste ? 'Teste termina em' : 'Próxima cobrança'}</Text>
              <Text style={s.dadoValor}>{fmtData(emTeste ? assinatura.trialEnd : assinatura.subscriptionEnd)}</Text>
            </View>
            <View style={s.dado}>
              <Text style={s.dadoRotulo}>Dias restantes</Text>
              <Text style={s.dadoValor}>{assinatura.daysRemaining ?? '—'}</Text>
            </View>
            <View style={s.dado}>
              <Text style={s.dadoRotulo}>Assinante desde</Text>
              <Text style={s.dadoValor}>{fmtData(assinatura.subscriptionStart ?? assinatura.trialStart)}</Text>
            </View>
          </View>

          {assinatura.canSubscribe && (
            <View style={s.edicao}>
              <PrimaryButton
                label={abrindoCheckout ? 'Abrindo pagamento…' : 'Assinar'}
                onPress={iniciarAssinatura}
                loading={abrindoCheckout}
              />
            </View>
          )}
        </Cartao>
      )}

      <Cartao titulo="Acesso">
        <Linha label="E-mail" valor={user?.email || '—'} />
        <Linha
          label="Senha"
          descricao="Troque a senha aqui mesmo, informando a atual."
          onPress={() => router.push('/trocar-senha')}
        />
        <Linha label="Aparência" descricao="Acompanha o modo claro ou escuro do seu celular." ultimo />
      </Cartao>

      <View style={s.acao}>
        <Pressable onPress={confirmarLogout} accessibilityRole="button" style={s.sair}>
          <Feather name="log-out" size={18} color={c.vermelhaTxt} />
          <Text style={s.sairTexto}>Sair da conta</Text>
        </Pressable>
        <Text style={s.rodapeCentro}>Encerra a sessão neste dispositivo.</Text>
      </View>

      <Cartao titulo="Documentos">
        <Linha label="Termos de Uso" onPress={() => router.push('/termos')} />
        <Linha label="Política de Privacidade" onPress={() => router.push('/privacidade')} ultimo />
      </Cartao>

      <Cartao titulo="Excluir conta">
        {excluindo ? (
          <View style={s.edicao}>
            <Text style={s.linhaDescricao}>
              Para confirmar, digite sua senha. Tudo será apagado na hora, inclusive neste aparelho.
            </Text>
            <Field
              label="Senha"
              secureTextEntry
              autoComplete="current-password"
              value={senhaExclusao}
              onChangeText={setSenhaExclusao}
              error={erroExclusao}
              autoFocus
            />
            <Pressable
              onPress={confirmarExclusao}
              disabled={enviandoExclusao}
              accessibilityRole="button"
              style={[s.excluir, enviandoExclusao && { opacity: 0.5 }]}
            >
              <Text style={s.excluirTexto}>{enviandoExclusao ? 'Excluindo…' : 'Excluir minha conta para sempre'}</Text>
            </Pressable>
            <TextButton label="Cancelar" tone="muted" onPress={cancelarExclusao} />
          </View>
        ) : (
          <Linha
            label="Excluir minha conta"
            descricao="Apaga sua conta e todos os dados. Não dá para desfazer."
            onPress={pedirExclusao}
            ultimo
          />
        )}
      </Cartao>
    </>
  )
}

/* ---------- tela ---------- */

export default function Configuracoes() {
  const { user } = useAuth()
  const { empresa } = useEmpresa()
  const [aba, setAba] = useState<Aba>('empresa')
  const s = useStyles()
  const teclado = useAlturaTeclado()

  const iniciais = (user?.nome ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join('')

  return (
    <View style={s.screen}>
      <Band title="Ajustes" />

      <View style={s.perfil}>
        <View style={s.avatar}>
          <Text style={s.avatarTexto}>{iniciais || '–'}</Text>
        </View>
        <View style={s.perfilTextos}>
          <Text style={s.perfilNome} numberOfLines={1}>{user?.nome ?? ''}</Text>
          <Text style={s.perfilSub} numberOfLines={1}>
            {empresa?.cnpj ? formatarCNPJ(empresa.cnpj) : user?.email ?? ''}
          </Text>
        </View>
      </View>

      <Abas ativa={aba} onChange={setAba} />

      <ScrollView
        key={aba}
        style={s.screen}
        // Espaço do teclado: sem ele o botão Salvar fica atrás do teclado
        contentContainerStyle={[s.content, { paddingBottom: Spacing.xxl + teclado }]}
        keyboardShouldPersistTaps="handled"
      >
        {aba === 'empresa' && <AbaEmpresa />}
        {aba === 'categorias' && <AbaCategorias />}
        {aba === 'alertas' && <AbaAlertas />}
        {aba === 'conta' && <AbaConta />}
      </ScrollView>
    </View>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: Spacing.xxl },

  perfil: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: Spacing.screenX, paddingVertical: Spacing.lg, backgroundColor: c.surface,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontFamily: Font.semibold, fontSize: 17, color: c.bg },
  perfilTextos: { flex: 1, minWidth: 0 },
  perfilNome: { fontFamily: Font.bold, fontSize: FontSize.xl, color: c.text },
  perfilSub: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, marginTop: 2, fontVariant: ['tabular-nums'] },

  abas: {
    flexDirection: 'row', backgroundColor: c.surface, paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  aba: {
    flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.xs,
    borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1,
  },
  abaOn: { borderBottomColor: c.text },
  abaTexto: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted },
  abaTextoOn: { fontFamily: Font.semibold, color: c.text },

  intro: { paddingHorizontal: Spacing.screenX, paddingTop: Spacing.xl, paddingBottom: Spacing.xs },
  introTitulo: { fontFamily: Font.semibold, fontSize: FontSize.xl, color: c.text, marginBottom: Spacing.xs },
  introTexto: { fontFamily: Font.regular, fontSize: FontSize.body, lineHeight: 20, color: c.text2 },

  bloco: { marginTop: Spacing.lg, paddingHorizontal: Spacing.screenX },
  blocoTitulo: { color: c.muted, fontSize: 13, marginBottom: Spacing.sm, paddingLeft: Spacing.xxs },
  cartao: {
    backgroundColor: c.surface, borderRadius: Radius.input, borderWidth: 1, borderColor: c.rule, overflow: 'hidden',
  },

  linha: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 56,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  linhaDivisor: { borderBottomWidth: 1, borderBottomColor: c.rule },
  linhaTextos: { flex: 1, minWidth: 0 },
  linhaLabel: { fontFamily: Font.semibold, fontSize: FontSize.body, color: c.text },
  linhaValor: { fontFamily: Font.regular, fontSize: FontSize.base, color: c.text2, marginTop: 2 },
  linhaDescricao: { fontFamily: Font.regular, fontSize: FontSize.small, lineHeight: 18, color: c.muted, marginTop: 2 },
  erroCnpj: { fontFamily: Font.regular, fontSize: FontSize.small, lineHeight: 18, color: c.vermelhaTxt, marginTop: 2 },

  edicao: { gap: Spacing.sm, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  input: {
    height: 48, borderWidth: 1, borderColor: c.rule, borderRadius: Radius.input, paddingHorizontal: 14,
    backgroundColor: c.surface, fontFamily: Font.regular, fontSize: FontSize.base, color: c.text,
  },

  alertaAjuste: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg, marginTop: -Spacing.xs },
  ajusteRotulo: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.muted, marginBottom: Spacing.sm },

  filtros: { paddingHorizontal: Spacing.screenX, marginTop: Spacing.lg },
  catMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  catPonto: { width: 8, height: 8, borderRadius: 2, marginTop: 2 },
  remover: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: -Spacing.sm },
  vazio: {
    fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted, textAlign: 'center',
    paddingVertical: Spacing.xl, paddingHorizontal: Spacing.lg,
  },

  planoTopo: { alignItems: 'flex-start', paddingVertical: Spacing.lg },
  planoNome: { fontFamily: Font.bold, fontSize: FontSize.xl, color: c.text },
  planoValor: { fontFamily: Font.bold, fontSize: FontSize.base, color: c.text, fontVariant: ['tabular-nums'] },
  dados: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, rowGap: Spacing.md },
  dado: { width: '50%', paddingRight: Spacing.sm },
  dadoRotulo: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.muted },
  dadoValor: { fontFamily: Font.medium, fontSize: FontSize.body, color: c.text, marginTop: 2, fontVariant: ['tabular-nums'] },

  acao: { paddingHorizontal: Spacing.screenX, marginTop: Spacing.xl },
  sair: {
    height: 52, borderRadius: Radius.button, borderWidth: 1, borderColor: c.rule, backgroundColor: c.surface,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
  },
  sairTexto: { fontFamily: Font.semibold, fontSize: FontSize.base, color: c.vermelhaTxt },
  excluir: {
    height: 48, borderRadius: Radius.button, borderWidth: 1.5, borderColor: c.vermelha, backgroundColor: c.vermelhaSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  excluirTexto: { fontFamily: Font.semibold, fontSize: FontSize.base, color: c.vermelhaTxt },

  rodape: {
    fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted,
    paddingHorizontal: Spacing.screenX, marginTop: Spacing.md,
  },
  rodapeCentro: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, textAlign: 'center', marginTop: Spacing.sm },
}))
