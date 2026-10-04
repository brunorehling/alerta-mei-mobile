import NetInfo from '@react-native-community/netinfo';
import { Stack, router, useSegments } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import 'react-native-reanimated';
import '../global.css';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { EmpresaProvider, useEmpresa } from '../contexts/empresaContext';
import { sincronizarPendentes } from '../services/sincronizacao';

export const unstable_settings = {
  anchor: '(tabs)',
};

function NavigationContent() {
  const colorScheme = useColorScheme();
  const { user, loading, refetchUser } = useAuth();
  const { empresa } = useEmpresa();
  const segments = useSegments(); // Substitui o useRootNavigationState de forma mais estável
  const [temInternet, setTemInternet] = useState<boolean | null>(null);
  // Evita loop de refetch: só tenta reautenticar uma vez a cada vez que a conexão volta
  const tentouReautenticar = useRef(false);

  // 1. Acompanha a conexão (o listener já é chamado com o estado atual ao assinar)
  useEffect(() => {
    return NetInfo.addEventListener(state => {
      setTemInternet(state.isConnected === true && state.isInternetReachable !== false);
    });
  }, []);

  // 2. Controla o fluxo de autenticação e redirecionamento de telas
  useEffect(() => {
    if (loading || temInternet === null) return;

    const tela = segments[0];

    // Sem internet e sem sessão carregada: só dá pra lançar offline
    if (!temInternet) {
      tentouReautenticar.current = false;
      if (!user && tela !== 'lancamentos-offline') router.replace('/lancamentos-offline');
      return;
    }

    // Internet voltou na tela offline: recarrega a sessão antes de decidir o destino
    if (tela === 'lancamentos-offline') {
      if (user) router.replace('/');
      else if (!tentouReautenticar.current) {
        tentouReautenticar.current = true;
        refetchUser();
      } else router.replace('/login');
      return;
    }

    // Se não estiver logado e não estiver nas telas de Auth, manda para o Login
    if (!user && tela !== 'login' && tela !== 'cadastro') {
      router.replace('/login');
    }
  }, [loading, user, segments, temInternet, refetchUser]);

  // 3. Envia os lançamentos salvos offline quando houver conexão e sessão
  useEffect(() => {
    if (!temInternet || !user || !empresa) return;

    const sincronizar = () => sincronizarPendentes(empresa.id).catch(() => {});
    sincronizar();

    const sub = AppState.addEventListener('change', estado => {
      if (estado === 'active') sincronizar();
    });
    return () => sub.remove();
  }, [temInternet, user, empresa]);

  // Enquanto carrega o estado inicial da sessão ou internet, mantém a tela em branco/splash
  if (loading || temInternet === null) return null;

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
