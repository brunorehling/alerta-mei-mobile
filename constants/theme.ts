// AlertaMEI design tokens: os mesmos do web (AlertaMei-frontend/src/index.css).
// Papel (fundo) e tinta (texto); a cor fica só nos marcadores e nos números que importam.
// Os nomes antigos foram mantidos para as telas não mudarem: azul = PJ, lilás = PF,
// verde = entrada/ok, vermelha = perigo, amarela = atenção, acento = destaque (aba ativa, risco de 80%).

export const LightColors = {
  bg: '#F3F0E8',          // papel
  surface: '#FBFAF6',     // branco (blocos)
  text: '#1A1915',        // tinta
  text2: '#55514A',       // tinta-2
  muted: '#85806F',       // tinta-3
  faint: '#A39E8E',
  rule: '#D9D4C7',        // linha
  ruleStrong: '#B8B2A2',
  track: '#EAE6DB',       // papel-2

  azul: '#2B4C7E',        // pj
  azulTxt: '#1A1915',     // links em tinta, como no web
  bandSub: '#55514A',
  verde: '#1F8A5B',       // receita
  verdeTxt: '#17603F',    // ok-texto
  verdeSoft: '#DDEEE4',   // ok-fundo
  vermelha: '#A23B2A',    // perigo
  vermelhaTxt: '#A23B2A',
  vermelhaSoft: '#F1E1DC',
  amarela: '#9A5B00',     // atenção
  amarelaSoft: '#F3E7CF',
  amarelaLine: '#D9C08F',
  lilas: '#7A4E8C',       // pf
  despesa: '#C2410C',
  acento: '#C2410C',

  btnBg: '#1A1915',
  btnFg: '#F3F0E8',
  onColor: '#FFFFFF',
  onAmarela: '#FFFFFF',
  scrim: 'rgba(26,25,21,0.35)',
  statusBar: 'dark' as 'dark' | 'light',
};

export type ThemeColors = typeof LightColors;

export const DarkColors: ThemeColors = {
  bg: '#09090b',
  surface: '#1E2029',
  text: '#f4f4f5',
  text2: '#a1a1aa',
  muted: '#71717a',
  faint: '#5b5b63',
  rule: '#27272a',
  ruleStrong: '#3f3f46',
  track: '#18181b',

  azul: '#38bdf8',
  azulTxt: '#f4f4f5',
  bandSub: '#a1a1aa',
  verde: '#34d399',
  verdeTxt: '#6ee7b7',
  verdeSoft: 'rgba(16,185,129,0.12)',
  vermelha: '#f87171',
  vermelhaTxt: '#f87171',
  vermelhaSoft: 'rgba(239,68,68,0.12)',
  amarela: '#fcd34d',
  amarelaSoft: 'rgba(245,158,11,0.12)',
  amarelaLine: 'rgba(245,158,11,0.35)',
  lilas: '#a78bfa',
  despesa: '#fb923c',
  acento: '#fbbf24',

  btnBg: '#f4f4f5',
  btnFg: '#09090b',
  onColor: '#09090b',
  onAmarela: '#09090b',
  scrim: 'rgba(0,0,0,0.6)',
  statusBar: 'light',
};

// Archivo, sem a versão condensada: títulos em peso 600 e sem caixa alta, como no web.
// Carregadas em app/_layout.tsx com useFonts.
export const Font = {
  regular: 'Archivo_400Regular',
  medium: 'Archivo_500Medium',
  semibold: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
  display: 'Archivo_600SemiBold',
  displayMedium: 'Archivo_500Medium',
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
  sign: 1,
  hero: -1.2,
} as const;

export const Radius = {
  tag: 2,
  bar: 7,
  input: 10,
  button: 4,
  sheet: 18,
  pill: 4,
  full: 999,
} as const;

export const LIMITE_MEI = 81000;
