import Feather from "@expo/vector-icons/Feather";
import { useState, type ComponentProps, type ReactNode } from "react";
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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Font,
  FontSize,
  LetterSpacing,
  Radius,
  Spacing,
  type ThemeColors,
} from "../constants/theme";
import { createThemedStyles, useColors } from "../hooks/use-app-theme";
import { useAlturaTeclado } from "../hooks/use-teclado";
import { fmt } from "../utils/format";

type FeatherName = ComponentProps<typeof Feather>["name"];

/** Estado de "pressionado" sem usar style em função (que o NativeWind ignora). */
function usePressionado() {
  const [ativo, setAtivo] = useState(false);
  return { ativo, on: () => setAtivo(true), off: () => setAtivo(false) };
}

export function Band({ title, right }: { title: string; right?: ReactNode }) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.band, { paddingTop: insets.top + Spacing.lg }]}>
      <Text style={s.bandTitle} numberOfLines={1}>
        {title}
      </Text>
      {typeof right === "string" ? (
        <Text style={s.bandSub} numberOfLines={1}>
          {right}
        </Text>
      ) : (
        right
      )}
    </View>
  );
}

export function BandAction({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const s = useStyles();
  return (
    <Pressable onPress={onPress} hitSlop={10}>
      <Text style={s.bandAction}>{label}</Text>
    </Pressable>
  );
}

export function Sign({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const s = useStyles();
  return <Text style={[s.sign, style]}>{children}</Text>;
}

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  const s = useStyles();
  return (
    <View style={s.secHeader}>
      <Sign>{title}</Sign>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={s.link}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Money({
  valor,
  size = FontSize.hero,
  color,
  sinal = false,
}: {
  valor: number;
  size?: number;
  color?: string;
  sinal?: boolean;
}) {
  const s = useStyles();
  const [inteiro, centavos] = fmt(Math.abs(valor)).split(",");
  const prefixo = valor < 0 ? "−" : sinal ? "+" : "";
  return (
    <Text
      style={[
        s.money,
        { fontSize: size, lineHeight: size * 1.02 },
        color ? { color } : null,
      ]}
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      <Text style={{ fontSize: size * 0.36 }}>R$ </Text>
      {prefixo}
      {inteiro}
      <Text style={{ fontSize: size * 0.52 }}>,{centavos}</Text>
    </Text>
  );
}

export function Tag({ origem }: { origem: string }) {
  const s = useStyles();
  const pf = origem === "PF";
  return (
    <View style={s.tag}>
      <View style={[s.tagQuad, pf ? s.tagPf : s.tagPj]} />
      <Text style={s.tagText}>{pf ? "PF" : "PJ"}</Text>
    </View>
  );
}

export type Tone = "verde" | "vermelha" | "amarela" | "azul" | "lilas";

const toneColor = (c: ThemeColors, tone: Tone) =>
  ({
    verde: c.verde,
    vermelha: c.vermelha,
    amarela: c.amarela,
    azul: c.azul,
    lilas: c.lilas,
  })[tone];

export function StateChip({ tone, label }: { tone: Tone; label: string }) {
  const s = useStyles();
  const c = useColors();
  const bg =
    tone === "verde"
      ? c.verdeSoft
      : tone === "vermelha"
        ? c.vermelhaSoft
        : tone === "amarela"
          ? c.amarelaSoft
          : c.track;
  return (
    <View style={[s.chip, { backgroundColor: bg }]}>
      <View style={[s.chipDot, { backgroundColor: toneColor(c, tone) }]} />
      <Text style={s.chipText}>{label}</Text>
    </View>
  );
}

export function Station({ tone, size = 14 }: { tone: Tone; size?: number }) {
  const c = useColors();
  return (
    <View
      style={{
        width: Math.round(size * 0.6),
        height: Math.round(size * 0.6),
        borderRadius: 2,
        margin: Math.round(size * 0.2),
        backgroundColor: toneColor(c, tone),
      }}
    />
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { label: string; value: T; tone?: "azul" | "lilas" }[];
  value: T | null;
  onChange: (v: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  const c = useColors();
  return (
    <View style={[s.seg, style]} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        const marca = o.tone ? (o.tone === "azul" ? c.azul : c.lilas) : null;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[s.segBtn, on && s.segBtnOn]}
          >
            {marca ? (
              <View style={[s.segMarca, { backgroundColor: marca }]} />
            ) : null}
            <Text style={[s.segText, on && s.segTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Halves<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T; tone: Tone; icon?: FeatherName }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const s = useStyles();
  const c = useColors();
  return (
    <View style={s.halves}>
      {options.map((o) => {
        const on = o.value === value;
        const cor = toneColor(c, o.tone);
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[s.half, on && s.halfOn]}
          >
            {o.icon ? (
              <Feather name={o.icon} size={18} color={on ? c.btnFg : cor} />
            ) : null}
            <Text style={[s.halfText, on && { color: c.btnFg }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ChoiceChips<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  const s = useStyles();
  return (
    <View style={s.choices}>
      {options.map((o) => {
        const on = o.value === value;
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
        );
      })}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  const c = useColors();
  const pressed = usePressionado();
  // Estilo em array, não em função: o NativeWind descarta style={({ pressed }) => …} e o botão some
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      onPressIn={pressed.on}
      onPressOut={pressed.off}
      style={[
        s.primary,
        (disabled || loading) && { opacity: 0.4 },
        pressed.ativo && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={c.btnFg} />
      ) : (
        <Text style={s.primaryText}>{label}</Text>
      )}
    </Pressable>
  );
}

export function TextButton({
  label,
  onPress,
  tone = "azul",
}: {
  label: string;
  onPress: () => void;
  tone?: "azul" | "muted";
}) {
  const s = useStyles();
  return (
    <Pressable onPress={onPress} hitSlop={10} style={s.textBtn}>
      <Text style={[s.link, tone === "muted" && s.linkMuted]}>{label}</Text>
    </Pressable>
  );
}

export function Fab({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const s = useStyles();
  const c = useColors();
  const pressed = usePressionado();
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
  );
}

export function Field({
  label,
  error,
  style,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const s = useStyles();
  const c = useColors();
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
  );
}

/** Checklist embaixo do campo de senha: vai marcando cada regra conforme a pessoa digita. */
export function SenhaChecklist({ senha }: { senha?: string }) {
  const s = useStyles();
  const c = useColors();
  const valor = senha ?? "";
  const itens = [
    { label: "8 caracteres", ok: valor.length >= 8 },
    { label: "uma letra", ok: /\p{L}/u.test(valor) },
    { label: "um número", ok: /\d/.test(valor) },
  ];
  return (
    <View style={s.checklist} accessibilityLabel="Requisitos da senha">
      {itens.map((i) => (
        <View key={i.label} style={s.checkItem}>
          <Feather
            name={i.ok ? "check" : "circle"}
            size={i.ok ? 14 : 10}
            color={i.ok ? c.verdeTxt : c.faint}
            style={s.checkIcone}
          />
          <Text style={[s.checkTexto, i.ok && { color: c.verdeTxt }]}>
            {i.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Caixa de marcar com texto ao lado (o texto pode ter links). */
export function Checkbox({
  checked,
  onChange,
  children,
  error,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  error?: string;
}) {
  const s = useStyles();
  const c = useColors();
  return (
    <View style={s.field}>
      <View style={s.checkboxLinha}>
        <Pressable
          onPress={() => onChange(!checked)}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          style={[
            s.checkbox,
            checked && { backgroundColor: c.btnBg, borderColor: c.btnBg },
            error && !checked ? { borderColor: c.vermelha } : null,
          ]}
        >
          {checked ? <Feather name="check" size={15} color={c.btnFg} /> : null}
        </Pressable>
        <Text style={s.checkboxTexto} onPress={() => onChange(!checked)}>
          {children}
        </Text>
      </View>
      {error ? <Text style={s.fieldError}>{error}</Text> : null}
    </View>
  );
}

/** Link dentro de um texto corrido. */
export function InlineLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const s = useStyles();
  return (
    <Text style={s.link} onPress={onPress} accessibilityRole="link" suppressHighlighting>
      {label}
    </Text>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  const s = useStyles();
  return <Text style={s.fieldLabel}>{children}</Text>;
}

export function LancamentoRow({
  descricao,
  meta,
  origem,
  tipo,
  valor,
  ultimo,
  aside,
}: {
  descricao: string;
  meta: string;
  origem: string;
  tipo: "RECEITA" | "DESPESA";
  valor: number;
  ultimo?: boolean;
  aside?: ReactNode;
}) {
  const s = useStyles();
  const entrada = tipo === "RECEITA";
  return (
    <View style={[s.row, ultimo && s.rowLast]}>
      <Tag origem={origem} />
      <View style={s.rowInfo}>
        <Text style={s.rowTitle} numberOfLines={1}>
          {descricao}
        </Text>
        <Text style={s.rowMeta} numberOfLines={1}>
          {meta}
        </Text>
        {aside}
      </View>
      <Text style={[s.rowValor, entrada ? s.in : s.out]}>
        {entrada ? "+" : "−"} {fmt(valor)}
      </Text>
    </View>
  );
}

export function Skeleton({
  w,
  h,
  style,
}: {
  w?: number | `${number}%`;
  h: number;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  return (
    <View style={[s.skeleton, { width: w ?? "100%", height: h }, style]} />
  );
}

export function Wordmark({ size = 54 }: { size?: number }) {
  const s = useStyles();
  return (
    <View>
      <Text style={[s.wordmark, { fontSize: size, lineHeight: size * 1.05 }]}>
        Alerta<Text style={s.wordmarkMei}>MEI</Text>
      </Text>
      <LinesMark />
    </View>
  );
}

export function LinesMark() {
  const c = useColors();
  return (
    <View
      style={{
        width: 32,
        height: 3,
        borderRadius: 1,
        marginTop: 14,
        backgroundColor: c.acento,
      }}
    />
  );
}

export function AuthShell({ children }: { children: ReactNode }) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  // No Android (edge-to-edge) a janela não encolhe: soma a altura do teclado para dar para rolar até o botão
  const teclado = useAlturaTeclado();
  const extraAndroid = Platform.OS === "android" ? teclado : 0;
  return (
    <KeyboardAvoidingView
      style={s.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          s.authContent,
          {
            paddingTop: insets.top + 56,
            paddingBottom: insets.bottom + 32 + extraAndroid,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function AuthTitle({ title, lead }: { title: string; lead?: string }) {
  const s = useStyles();
  return (
    <View style={{ marginBottom: 36 }}>
      <Text style={s.authTitle}>{title}</Text>
      <LinesMark />
      {lead ? <Text style={s.authLead}>{lead}</Text> : null}
    </View>
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: "amarela" | "vermelha" | "verde";
  children: ReactNode;
}) {
  const s = useStyles();
  const c = useColors();
  const bg =
    tone === "verde"
      ? c.verdeSoft
      : tone === "vermelha"
        ? c.vermelhaSoft
        : c.amarelaSoft;
  const line =
    tone === "verde"
      ? c.verde
      : tone === "vermelha"
        ? c.vermelha
        : c.amarelaLine;
  return (
    <View style={[s.notice, { backgroundColor: bg, borderColor: line }]}>
      {children}
    </View>
  );
}

/** Falha ao carregar dados: avisa em vez de mostrar R$ 0 e oferece tentar de novo. */
export function ErroCarga({
  onTentar,
  mensagem,
}: {
  onTentar: () => void;
  mensagem?: string;
}) {
  const s = useStyles();
  return (
    <View style={s.erroCarga}>
      <Notice tone="vermelha">
        <Text style={s.erroCargaTexto}>
          {mensagem ??
            "Não foi possível carregar os dados. Verifique sua conexão."}
        </Text>
      </Notice>
      <PrimaryButton
        label="Tentar de novo"
        onPress={onTentar}
        style={{ marginTop: Spacing.lg }}
      />
    </View>
  );
}

const useStyles = createThemedStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.bg },

  erroCarga: { paddingHorizontal: Spacing.screenX, paddingTop: Spacing.xl },
  erroCargaTexto: {
    fontFamily: Font.regular,
    fontSize: FontSize.body,
    color: c.text,
  },

  // Cabeçalho como o .cab do web: título grande na cor do texto, sobre o fundo da tela
  band: {
    backgroundColor: c.bg,
    paddingHorizontal: Spacing.screenX,
    paddingBottom: Spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: Spacing.md,
  },
  bandTitle: {
    fontFamily: Font.semibold,
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.9,
    color: c.text,
    flexShrink: 1,
  },
  bandSub: {
    fontFamily: Font.regular,
    fontSize: FontSize.small,
    color: c.text2,
    flexShrink: 1,
    marginBottom: 5,
  },
  bandAction: {
    fontFamily: Font.medium,
    fontSize: FontSize.small,
    color: c.text,
    textDecorationLine: "underline",
    marginBottom: 5,
  },

  // .subtitulo do web: maiúsculas pequenas, espaçadas, em cinza
  sign: {
    fontFamily: Font.medium,
    fontSize: FontSize.label,
    color: c.muted,
    textTransform: "uppercase",
    letterSpacing: LetterSpacing.sign,
  },
  secHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.screenX,
    marginBottom: Spacing.xs,
    minHeight: 32,
  },
  link: {
    fontFamily: Font.medium,
    fontSize: FontSize.small,
    color: c.azulTxt,
    textDecorationLine: "underline",
  },
  linkMuted: { color: c.muted },
  textBtn: { minHeight: 40, justifyContent: "center" },

  money: {
    fontFamily: Font.semibold,
    color: c.text,
    letterSpacing: LetterSpacing.hero,
    fontVariant: ["tabular-nums"],
  },

  tag: { width: 30, flexDirection: "row", alignItems: "center", gap: 5 },
  tagQuad: { width: 7, height: 7, borderRadius: 1 },
  tagPj: { backgroundColor: c.azul },
  tagPf: { backgroundColor: c.lilas },
  tagText: {
    fontFamily: Font.medium,
    fontSize: FontSize.label,
    color: c.muted,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    alignSelf: "flex-start",
  },
  chipDot: { width: 7, height: 7, borderRadius: 2 },
  chipText: {
    fontFamily: Font.semibold,
    fontSize: FontSize.label,
    color: c.text,
  },

  seg: {
    flexDirection: "row",
    backgroundColor: c.track,
    borderWidth: 1,
    borderColor: c.rule,
    borderRadius: 7,
    padding: 3,
    gap: 2,
    alignSelf: "flex-start",
  },
  segBtn: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  segBtnOn: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.ruleStrong,
  },
  segMarca: { width: 7, height: 7, borderRadius: 1 },
  segText: {
    fontFamily: Font.regular,
    fontSize: FontSize.small,
    color: c.text2,
  },
  segTextOn: { fontFamily: Font.medium, color: c.text },

  halves: { flexDirection: "row", gap: Spacing.sm },
  half: {
    flex: 1,
    height: 50,
    borderRadius: Radius.button,
    borderWidth: 1,
    borderColor: c.ruleStrong,
    backgroundColor: c.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  halfOn: { backgroundColor: c.btnBg, borderColor: c.btnBg },
  halfText: {
    fontFamily: Font.medium,
    fontSize: FontSize.base,
    color: c.text,
  },

  choices: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  choice: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: c.ruleStrong,
    backgroundColor: c.surface,
    justifyContent: "center",
  },
  choiceOn: { backgroundColor: c.btnBg, borderColor: c.btnBg },
  choiceText: {
    fontFamily: Font.regular,
    fontSize: FontSize.body,
    color: c.text,
  },
  choiceTextOn: { fontFamily: Font.medium, color: c.btnFg },

  primary: {
    height: 48,
    borderRadius: Radius.button,
    backgroundColor: c.btnBg,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    fontFamily: Font.medium,
    fontSize: FontSize.base,
    color: c.btnFg,
  },

  fab: {
    position: "absolute",
    right: Spacing.screenX,
    bottom: Spacing.lg,
    height: 50,
    paddingLeft: 14,
    paddingRight: 18,
    borderRadius: Radius.button,
    backgroundColor: c.btnBg,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  fabText: {
    fontFamily: Font.medium,
    fontSize: FontSize.base,
    color: c.btnFg,
  },

  field: { marginBottom: Spacing.lg },
  fieldLabel: {
    fontFamily: Font.regular,
    fontSize: FontSize.small,
    color: c.muted,
    marginBottom: 6,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: c.rule,
    borderRadius: Radius.button,
    paddingHorizontal: 12,
    backgroundColor: c.surface,
    fontFamily: Font.regular,
    fontSize: FontSize.base,
    color: c.text,
  },
  fieldError: {
    fontFamily: Font.medium,
    fontSize: FontSize.label,
    color: c.vermelhaTxt,
    marginTop: 6,
  },

  checklist: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 14,
    rowGap: 4,
    marginTop: -6,
    marginBottom: Spacing.lg,
  },
  checkItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  checkIcone: { width: 14, textAlign: "center" },
  checkTexto: {
    fontFamily: Font.regular,
    fontSize: FontSize.label,
    color: c.muted,
  },

  checkboxLinha: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: c.ruleStrong,
    backgroundColor: c.surface,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxTexto: {
    flex: 1,
    fontFamily: Font.regular,
    fontSize: FontSize.body,
    lineHeight: 21,
    color: c.text2,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    minHeight: 58,
    paddingVertical: 8,
    paddingHorizontal: Spacing.screenX,
    borderBottomWidth: 1,
    borderBottomColor: c.rule,
  },
  rowLast: { borderBottomWidth: 0 },
  rowInfo: { flex: 1, minWidth: 0 },
  rowTitle: {
    fontFamily: Font.regular,
    fontSize: FontSize.base,
    color: c.text,
  },
  rowMeta: {
    fontFamily: Font.regular,
    fontSize: FontSize.label,
    color: c.muted,
    marginTop: 2,
  },
  rowValor: {
    fontFamily: Font.medium,
    fontSize: FontSize.base,
    fontVariant: ["tabular-nums"],
  },
  in: { color: c.verdeTxt },
  // Saídas sem cor, como na tabela do web; só a entrada ganha verde
  out: { color: c.text },

  skeleton: { backgroundColor: c.track, borderRadius: 4 },

  wordmark: { fontFamily: Font.semibold, color: c.text, letterSpacing: -1.5 },
  wordmarkMei: { color: c.verde },
  authContent: { flexGrow: 1, paddingHorizontal: 24 },
  authTitle: {
    fontFamily: Font.semibold,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -1,
    color: c.text,
  },
  authLead: {
    fontFamily: Font.regular,
    fontSize: FontSize.lg,
    lineHeight: 22,
    color: c.text2,
    marginTop: 16,
  },

  notice: { borderWidth: 1, borderRadius: Radius.input, padding: 14, gap: 6 },
}));
