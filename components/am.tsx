import Feather from '@expo/vector-icons/Feather'
import { useState, type ComponentProps, type ReactNode } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Font, FontSize, LetterSpacing, Radius, Spacing, type ThemeColors } from '../constants/theme'
import { createThemedStyles, useColors } from '../hooks/use-app-theme'
import { useAlturaTeclado } from '../hooks/use-teclado'
import { fmt } from '../utils/format'

type FeatherName = ComponentProps<typeof Feather>['name']

/** Estado de "pressionado" sem usar style em função (que o NativeWind ignora). */
function usePressionado() {
  const [ativo, setAtivo] = useState(false)
  return { ativo, on: () => setAtivo(true), off: () => setAtivo(false) }
}

export function Band({ title, right }: { title: string; right?: ReactNode }) {
  const s = useStyles()
  const insets = useSafeAreaInsets()
  return (
    <View style={[s.band, { paddingTop: insets.top + Spacing.lg }]}>
      <Text style={s.bandTitle} numberOfLines={1}>{title}</Text>
      {typeof right === 'string' ? <Text style={s.bandSub} numberOfLines={1}>{right}</Text> : right}
    </View>
  )
}

export function BandAction({ label, onPress }: { label: string; onPress: () => void }) {
  const s = useStyles()
  return (
    <Pressable onPress={onPress} hitSlop={10}>
      <Text style={s.bandAction}>{label}</Text>
    </Pressable>
  )
}

export function Sign({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const s = useStyles()
  return <Text style={[s.sign, style]}>{children}</Text>
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const s = useStyles()
  return (
    <View style={s.secHeader}>
      <Sign>{title}</Sign>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={s.link}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export function Money({
  valor, size = FontSize.hero, color, sinal = false,
}: { valor: number; size?: number; color?: string; sinal?: boolean }) {
  const s = useStyles()
  const [inteiro, centavos] = fmt(Math.abs(valor)).split(',')
  const prefixo = valor < 0 ? '−' : sinal ? '+' : ''
  return (
    <Text
      style={[s.money, { fontSize: size, lineHeight: size * 1.02 }, color ? { color } : null]}
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      <Text style={{ fontSize: size * 0.36 }}>R$ </Text>
      {prefixo}{inteiro}
      <Text style={{ fontSize: size * 0.52 }}>,{centavos}</Text>
    </Text>
  )
}

export function Tag({ origem }: { origem: string }) {
  const s = useStyles()
  const pf = origem === 'PF'
  return (
    <View style={[s.tag, pf ? s.tagPf : s.tagPj]}>
      <Text style={s.tagText}>{pf ? 'PF' : 'PJ'}</Text>
    </View>
  )
}

export type Tone = 'verde' | 'vermelha' | 'amarela' | 'azul' | 'lilas'

const toneColor = (c: ThemeColors, tone: Tone) =>
  ({ verde: c.verde, vermelha: c.vermelha, amarela: c.amarela, azul: c.azul, lilas: c.lilas })[tone]

export function StateChip({ tone, label }: { tone: Tone; label: string }) {
  const s = useStyles()
  const c = useColors()
  const bg = tone === 'verde' ? c.verdeSoft : tone === 'vermelha' ? c.vermelhaSoft : c.amarelaSoft
  return (
    <View style={[s.chip, { backgroundColor: bg }]}>
      <View style={[s.chipDot, { backgroundColor: toneColor(c, tone) }]} />
      <Text style={s.chipText}>{label}</Text>
    </View>
  )
}

export function Station({ tone, size = 14 }: { tone: Tone; size?: number }) {
  const c = useColors()
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2,
        borderWidth: size > 14 ? 4 : 3, borderColor: toneColor(c, tone), backgroundColor: c.surface,
      }}
    />
  )
}

export function Segmented<T extends string>({
  options, value, onChange, style,
}: {
  options: { label: string; value: T; tone?: 'azul' | 'lilas' }[]
  value: T | null
  onChange: (v: T) => void
  style?: StyleProp<ViewStyle>
}) {
  const s = useStyles()
  const c = useColors()
  return (
    <View style={[s.seg, style]} accessibilityRole="tablist">
      {options.map(o => {
        const on = o.value === value
        const tint = on && o.tone ? (o.tone === 'azul' ? c.azul : c.lilas) : null
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[s.segBtn, on && s.segBtnOn, tint ? { backgroundColor: tint } : null]}
          >
            <Text style={[s.segText, on && s.segTextOn, tint ? { color: c.onColor } : null]}>{o.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function Halves<T extends string>({
  options, value, onChange,
}: {
  options: { label: string; value: T; tone: Tone; icon?: FeatherName }[]
  value: T
  onChange: (v: T) => void
}) {
  const s = useStyles()
  const c = useColors()
  return (
    <View style={s.halves}>
      {options.map(o => {
        const on = o.value === value
        const cor = toneColor(c, o.tone)
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[s.half, on && { backgroundColor: cor, borderColor: cor }]}
          >
            {o.icon ? <Feather name={o.icon} size={18} color={on ? c.onColor : c.text} /> : null}
            <Text style={[s.halfText, on && { color: c.onColor }]}>{o.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function ChoiceChips<T extends string | number>({
  options, value, onChange,
}: {
  options: { label: string; value: T }[]
  value: T | null
  onChange: (v: T) => void
}) {
  const s = useStyles()
  return (
    <View style={s.choices}>
      {options.map(o => {
        const on = o.value === value
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[s.choice, on && s.choiceOn]}
          >
            <Text style={[s.choiceText, on && s.choiceTextOn]}>{o.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function PrimaryButton({
  label, onPress, disabled, loading, style,
}: { label: string; onPress: () => void; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const s = useStyles()
  const c = useColors()
  const pressed = usePressionado()
  // Estilo em array, não em função: o NativeWind descarta style={({ pressed }) => …} e o botão some
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      onPressIn={pressed.on}
      onPressOut={pressed.off}
      style={[s.primary, (disabled || loading) && { opacity: 0.4 }, pressed.ativo && { opacity: 0.85 }, style]}
    >
      {loading ? <ActivityIndicator color={c.btnFg} /> : <Text style={s.primaryText}>{label}</Text>}
    </Pressable>
  )
}

export function TextButton({ label, onPress, tone = 'azul' }: { label: string; onPress: () => void; tone?: 'azul' | 'muted' }) {
  const s = useStyles()
  return (
    <Pressable onPress={onPress} hitSlop={10} style={s.textBtn}>
      <Text style={[s.link, tone === 'muted' && s.linkMuted]}>{label}</Text>
    </Pressable>
  )
}

export function Fab({ label, onPress }: { label: string; onPress: () => void }) {
  const s = useStyles()
  const c = useColors()
  const pressed = usePressionado()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      onPressIn={pressed.on}
      onPressOut={pressed.off}
      style={[s.fab, pressed.ativo && { transform: [{ scale: 0.96 }] }]}
    >
      <Feather name="plus" size={20} color={c.btnFg} />
      <Text style={s.fabText}>{label}</Text>
    </Pressable>
  )
}

export function Field({ label, error, style, ...props }: TextInputProps & { label: string; error?: string }) {
  const s = useStyles()
  const c = useColors()
  return (
    <View style={s.field}>
      <Text style={s.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={c.faint}
        style={[s.input, error ? { borderColor: c.vermelha } : null, style]}
        {...props}
      />
      {error ? <Text style={s.fieldError}>{error}</Text> : null}
    </View>
  )
}

export function FieldLabel({ children }: { children: ReactNode }) {
  const s = useStyles()
  return <Text style={s.fieldLabel}>{children}</Text>
}

export function LancamentoRow({
  descricao, meta, origem, tipo, valor, ultimo, aside,
}: {
  descricao: string
  meta: string
  origem: string
  tipo: 'RECEITA' | 'DESPESA'
  valor: number
  ultimo?: boolean
  aside?: ReactNode
}) {
  const s = useStyles()
  const entrada = tipo === 'RECEITA'
  return (
    <View style={[s.row, ultimo && s.rowLast]}>
      <Tag origem={origem} />
      <View style={s.rowInfo}>
        <Text style={s.rowTitle} numberOfLines={1}>{descricao}</Text>
        <Text style={s.rowMeta} numberOfLines={1}>{meta}</Text>
        {aside}
      </View>
      <Text style={[s.rowValor, entrada ? s.in : s.out]}>
        {entrada ? '+' : '−'} {fmt(valor)}
      </Text>
    </View>
  )
}

export function Skeleton({ w, h, style }: { w?: number | `${number}%`; h: number; style?: StyleProp<ViewStyle> }) {
  const s = useStyles()
  return <View style={[s.skeleton, { width: w ?? '100%', height: h }, style]} />
}

export function Wordmark({ size = 54 }: { size?: number }) {
  const s = useStyles()
  return (
    <View>
      <Text style={[s.wordmark, { fontSize: size, lineHeight: size * 0.95 }]}>
        ALERTA<Text style={s.wordmarkMei}>MEI</Text>
      </Text>
      <LinesMark />
    </View>
  )
}

export function LinesMark() {
  const c = useColors()
  return (
    <View style={{ flexDirection: 'row', gap: 4, marginTop: 14 }}>
      {[c.azul, c.verde, c.vermelha, c.amarela, c.lilas].map(cor => (
        <View key={cor} style={{ width: 28, height: 6, borderRadius: 3, backgroundColor: cor }} />
      ))}
    </View>
  )
}

export function AuthShell({ children }: { children: ReactNode }) {
  const s = useStyles()
  const insets = useSafeAreaInsets()
  // No Android (edge-to-edge) a janela não encolhe: soma a altura do teclado para dar para rolar até o botão
  const teclado = useAlturaTeclado()
  const extraAndroid = Platform.OS === 'android' ? teclado : 0
  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[s.authContent, { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 32 + extraAndroid }]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export function AuthTitle({ title, lead }: { title: string; lead?: string }) {
  const s = useStyles()
  return (
    <View style={{ marginBottom: 36 }}>
      <Text style={s.authTitle}>{title}</Text>
      <LinesMark />
      {lead ? <Text style={s.authLead}>{lead}</Text> : null}
    </View>
  )
}

export function Notice({ tone, children }: { tone: 'amarela' | 'vermelha' | 'verde'; children: ReactNode }) {
  const s = useStyles()
  const c = useColors()
  const bg = tone === 'verde' ? c.verdeSoft : tone === 'vermelha' ? c.vermelhaSoft : c.amarelaSoft
  const line = tone === 'verde' ? c.verde : tone === 'vermelha' ? c.vermelha : c.amarelaLine
  return <View style={[s.notice, { backgroundColor: bg, borderColor: line }]}>{children}</View>
}

/** Falha ao carregar dados: avisa em vez de mostrar R$ 0 e oferece tentar de novo. */
export function ErroCarga({ onTentar, mensagem }: { onTentar: () => void; mensagem?: string }) {
  const s = useStyles()
  return (
    <View style={s.erroCarga}>
      <Notice tone="vermelha">
        <Text style={s.erroCargaTexto}>
          {mensagem ?? 'Não foi possível carregar os dados. Verifique sua conexão.'}
        </Text>
      </Notice>
      <PrimaryButton label="Tentar de novo" onPress={onTentar} style={{ marginTop: Spacing.lg }} />
    </View>
  )
}

const useStyles = createThemedStyles(c => ({
  screen: { flex: 1, backgroundColor: c.bg },

  erroCarga: { paddingHorizontal: Spacing.screenX, paddingTop: Spacing.xl },
  erroCargaTexto: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.text },

  band: {
    backgroundColor: c.azul, paddingHorizontal: Spacing.screenX, paddingBottom: Spacing.md,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: Spacing.md,
  },
  bandTitle: { fontFamily: Font.display, fontSize: FontSize.title, lineHeight: 26, color: c.onColor, textTransform: 'uppercase', flexShrink: 1 },
  bandSub: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.bandSub, flexShrink: 1, marginBottom: 2 },
  bandAction: { fontFamily: Font.semibold, fontSize: FontSize.small, color: c.onColor, marginBottom: 2 },

  sign: { fontFamily: Font.display, fontSize: 14, color: c.text, textTransform: 'uppercase', letterSpacing: LetterSpacing.sign },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.screenX, marginBottom: Spacing.xs, minHeight: 32 },
  link: { fontFamily: Font.semibold, fontSize: FontSize.small, color: c.azulTxt },
  linkMuted: { color: c.muted },
  textBtn: { minHeight: 40, justifyContent: 'center' },

  money: { fontFamily: Font.display, color: c.text, letterSpacing: LetterSpacing.hero, fontVariant: ['tabular-nums'] },

  tag: { width: 30, height: 20, borderRadius: Radius.tag, alignItems: 'center', justifyContent: 'center' },
  tagPj: { backgroundColor: c.azul },
  tagPf: { backgroundColor: c.lilas },
  tagText: { fontFamily: Font.display, fontSize: 11, color: c.onColor, letterSpacing: 0.4 },

  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, alignSelf: 'flex-start' },
  chipDot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontFamily: Font.bold, fontSize: FontSize.label, color: c.text },

  seg: { flexDirection: 'row', backgroundColor: c.track, borderRadius: 9, padding: 3, alignSelf: 'flex-start' },
  segBtn: { height: 34, paddingHorizontal: 12, borderRadius: 7, justifyContent: 'center' },
  segBtnOn: { backgroundColor: c.surface, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  segText: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.text2 },
  segTextOn: { fontFamily: Font.bold, color: c.text },

  halves: { flexDirection: 'row', gap: Spacing.sm },
  half: {
    flex: 1, height: 52, borderRadius: Radius.input, borderWidth: 2, borderColor: c.rule, backgroundColor: c.surface,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
  },
  halfText: { fontFamily: Font.bold, fontSize: FontSize.base, color: c.text },

  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  choice: { height: 36, paddingHorizontal: 14, borderRadius: Radius.pill, borderWidth: 1, borderColor: c.ruleStrong, backgroundColor: c.surface, justifyContent: 'center' },
  choiceOn: { backgroundColor: c.btnBg, borderColor: c.btnBg },
  choiceText: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.text },
  choiceTextOn: { fontFamily: Font.bold, color: c.btnFg },

  primary: { height: 54, borderRadius: Radius.button, backgroundColor: c.btnBg, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontFamily: Font.bold, fontSize: FontSize.lg, color: c.btnFg },

  fab: {
    position: 'absolute', right: Spacing.screenX, bottom: Spacing.lg, height: 52, paddingLeft: 16, paddingRight: 20,
    borderRadius: Radius.button, backgroundColor: c.btnBg, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 6,
  },
  fabText: { fontFamily: Font.bold, fontSize: FontSize.base, color: c.btnFg },

  field: { marginBottom: Spacing.lg },
  fieldLabel: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted, marginBottom: 6 },
  input: {
    height: 50, borderWidth: 1, borderColor: c.rule, borderRadius: Radius.input, paddingHorizontal: 14,
    backgroundColor: c.surface, fontFamily: Font.regular, fontSize: FontSize.base, color: c.text,
  },
  fieldError: { fontFamily: Font.medium, fontSize: FontSize.label, color: c.vermelhaTxt, marginTop: 6 },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 58, paddingVertical: 8,
    paddingHorizontal: Spacing.screenX, borderBottomWidth: 1, borderBottomColor: c.rule,
  },
  rowLast: { borderBottomWidth: 0 },
  rowInfo: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: Font.regular, fontSize: FontSize.base, color: c.text },
  rowMeta: { fontFamily: Font.regular, fontSize: FontSize.label, color: c.muted, marginTop: 2 },
  rowValor: { fontFamily: Font.bold, fontSize: FontSize.lg, fontVariant: ['tabular-nums'] },
  in: { color: c.verdeTxt },
  out: { color: c.vermelhaTxt },

  skeleton: { backgroundColor: c.track, borderRadius: 4 },

  wordmark: { fontFamily: Font.display, color: c.text, letterSpacing: -0.5 },
  wordmarkMei: { color: c.azulTxt },
  authContent: { flexGrow: 1, paddingHorizontal: 24 },
  authTitle: { fontFamily: Font.display, fontSize: 40, lineHeight: 40, color: c.text, textTransform: 'uppercase' },
  authLead: { fontFamily: Font.regular, fontSize: FontSize.lg, lineHeight: 22, color: c.text2, marginTop: 16 },

  notice: { borderWidth: 1, borderRadius: Radius.input, padding: 14, gap: 6 },
}))
