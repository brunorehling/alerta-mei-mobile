import { Platform } from 'react-native';

// AlertaMEI design tokens
// Cores com função fixa: verde = entrada, vermelho = saída, azul = negócio (PJ)
// e marca, lilás = pessoal (PF), amarelo = atenção.

export const LightColors = {
  bg: '#F3F2EE',
  surface: '#FFFFFF',
  text: '#141414',
  text2: '#3A3935',
  muted: '#66645D',
  faint: '#99968D',
  rule: '#DCDAD3',
  ruleStrong: '#BDBBB3',
  track: '#E7E5DE',

  azul: '#0455A1',
  azulTxt: '#0455A1',
  bandSub: '#D6E4F3',
  verde: '#00875A',
  verdeTxt: '#007A51',
  verdeSoft: '#DDF1E8',
  vermelha: '#E3342F',
  vermelhaTxt: '#C4231F',
  vermelhaSoft: '#FBE1DF',
  amarela: '#FFCE00',
  amarelaSoft: '#FFF4C2',
  amarelaLine: '#E6C200',
  lilas: '#8E3A8F',

  btnBg: '#141414',
  btnFg: '#FFFFFF',
  onColor: '#FFFFFF',
  onAmarela: '#141414',
  scrim: 'rgba(20,20,20,0.45)',
  statusBar: 'dark' as 'dark' | 'light',
};

export type ThemeColors = typeof LightColors;

export const DarkColors: ThemeColors = {
  bg: '#111215',
  surface: '#1B1C20',
  text: '#F2F1ED',
  text2: '#CFCDC6',
  muted: '#9C9A92',
  faint: '#6F6D67',
  rule: '#2B2C31',
  ruleStrong: '#45464C',
  track: '#2A2B31',

  azul: '#0A5CB3',
  azulTxt: '#6AAEF5',
  bandSub: '#BFD6F0',
  verde: '#12A472',
  verdeTxt: '#3DD39B',
  verdeSoft: '#12302A',
  vermelha: '#F0443D',
  vermelhaTxt: '#FF7A72',
  vermelhaSoft: '#3A1A19',
  amarela: '#FFCE00',
  amarelaSoft: '#3B3210',
  amarelaLine: '#6B5A12',
  lilas: '#A64FA7',

  btnBg: '#F2F1ED',
  btnFg: '#111215',
  onColor: '#FFFFFF',
  onAmarela: '#141414',
  scrim: 'rgba(0,0,0,0.6)',
  statusBar: 'light',
};

// Archivo para texto e Archivo Narrow (condensada) para números grandes e rótulos de placa.
// Carregadas em app/_layout.tsx com useFonts.
export const Font = {
  regular: 'Archivo_400Regular',
  medium: 'Archivo_500Medium',
  semibold: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
  display: 'ArchivoNarrow_700Bold',
  displayMedium: 'ArchivoNarrow_600SemiBold',
} as const;

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  screenX: 20,
  section: 28,
  row: 14,
} as const;

export const FontSize = {
  tab: 11,
  caption: 11,
  label: 12,
  small: 13,
  body: 14,
  base: 15,
  lg: 16,
  xl: 17,
  title: 24,
  stat: 34,
  valor: 56,
  hero: 76,
} as const;

export const LetterSpacing = {
  sign: 0.4,
  hero: -1.2,
} as const;

export const Radius = {
  tag: 3,
  bar: 7,
  input: 10,
  button: 12,
  sheet: 18,
  pill: 18,
  full: 999,
} as const;

export const LIMITE_MEI = 81000;

// Tokens do template Expo (usados por components/themed-*, collapsible e modal)

export const Colors = {
  light: {
    text: LightColors.text,
    background: LightColors.bg,
    tint: LightColors.azul,
    icon: LightColors.muted,
    tabIconDefault: LightColors.muted,
    tabIconSelected: LightColors.text,
  },
  dark: {
    text: DarkColors.text,
    background: DarkColors.bg,
    tint: DarkColors.azulTxt,
    icon: DarkColors.muted,
    tabIconDefault: DarkColors.muted,
    tabIconSelected: DarkColors.text,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
