import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import '../global.css';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '../contexts/AuthContext';
import { EmpresaProvider } from '../contexts/empresaContext';
import { isAuthenticated } from '../services/auth';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [autenticado, setAutenticado] = useState<boolean | null>(null);
  const navigationState = useRootNavigationState();

  useEffect(() => {
    async function verificarAuth() {
      const ok = await isAuthenticated();
      setAutenticado(ok);
    }
    verificarAuth();
  }, []);

  useEffect(() => {
    if (!navigationState?.key) return;
    if (autenticado === false) {
      router.replace('/login');
    }
  }, [autenticado, navigationState?.key]);

  if (autenticado === null) return null;

  return (
    <AuthProvider>
      <EmpresaProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="cadastro" options={{ headerShown: false }} />
            <Stack.Screen name="cadastro-empresa" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </EmpresaProvider>
    </AuthProvider>
  );
}