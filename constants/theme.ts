import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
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

export const Palette = {
  bg: '#111312', 
  text: '#ecece8', 
  muted: '#858a86', 
  faint: '#4f5451', 
  green: '#86b596', 
  red: '#c98a82', 
  amber: '#c9b27a',
  hairline: 'rgba(255,255,255,0.07)', 
  borderStrong: 'rgba(255,255,255,0.25)', 
  greenBorder: 'rgba(134,181,150,0.4)', 
  greenSoft: 'rgba(134,181,150,0.5)', 
} as const;

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  screenX: 24,
  screenTop: 28,
  section: 30,
  row: 14,
} as const;

export const FontSize = {
  tab: 10, 
  caption: 11,
  label: 12, 
  small: 13, 
  body: 14,
  base: 15, 
  lg: 16, 
  xl: 18, 
  stat: 20, 
  title: 22, 
  display: 34, 
  hero: 42, 
} as const;

export const FontWeight = {
  regular: '400',
  medium: '500',
} as const;

export const LetterSpacing = {
  label: 0.24,
  caps: 0.66, 
  hero: -0.84, 
} as const;

export const Radius = {
  track: 2,
  bar: 4,
  button: 10,
  switch: 11,
  chip: 14,
  full: 999,
} as const;
