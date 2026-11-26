import { StyleSheet } from 'react-native';

import { DarkColors, LightColors, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useColors(): ThemeColors {
  return useColorScheme() === 'dark' ? DarkColors : LightColors;
}

/**
 * Cria os estilos uma vez para cada tema e devolve um hook que escolhe o certo.
 * Uso: const useStyles = createThemedStyles(c => ({ ... })); const styles = useStyles();
 */
export function createThemedStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (c: ThemeColors) => T,
) {
  const light = StyleSheet.create(factory(LightColors));
  const dark = StyleSheet.create(factory(DarkColors));
  return function useThemedStyles() {
    return useColorScheme() === 'dark' ? dark : light;
  };
}
