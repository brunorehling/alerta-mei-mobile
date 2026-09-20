import NetInfo from '@react-native-community/netinfo';
import { Stack, router, useSegments } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import '../global.css';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { EmpresaProvider } from '../contexts/empresaContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function NavigationContent() {
  const colorScheme = useColorScheme();
  const { user, loading } = useAuth();
  const segments = useSegments(); // Substitui o useRootNavigationState de forma mais estável
  const [conexaoChecada, setConexaoChecada] = useState(false);
  const [temInternet, setTemInternet] = useState(true);

  // 1. Checa a conexão com a internet uma única vez no início
  useEffect(() => {
    NetInfo.fetch().then(state => {
      setTemInternet(!!state.isConnected);
      setConexaoChecada(true);
    });
  }, []);

  // 2. Controla o fluxo de autenticação e redirecionamento de telas
  useEffect(() => {
    if (loading || !conexaoChecada) return;

    const noLoginScreen = segments[0] === 'login';
    const noCadastroScreen = segments[0] === 'cadastro';
    const noOfflineScreen = segments[0] === 'lancamentos-offline';

    // Se estiver sem internet e não estiver na tela offline, redireciona
    if (!temInternet && !noOfflineScreen) {
      router.replace('/lancamentos-offline');
      return;
    }

    // Se não estiver logado e não estiver nas telas de Auth, manda para o Login
    if (!user && !noLoginScreen && !noCadastroScreen && temInternet) {
      router.replace('/login');
    }
  }, [loading, user, segments, conexaoChecada, temInternet]);

  // Enquanto carrega o estado inicial da sessão ou internet, mantém a tela em branco/splash
  if (loading || !conexaoChecada) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="cadastro" options={{ headerShown: false }} />
        <Stack.Screen name="cadastro-empresa" options={{ headerShown: false }} />
        <Stack.Screen name="lancamentos-offline" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

// O RootLayout apenas envelopa a aplicação com os Contexts Globais necessários
export default function RootLayout() {
  return (
    <AuthProvider>
      <EmpresaProvider>
        <NavigationContent />
      </EmpresaProvider>
    </AuthProvider>
  );
}
