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
  const segments = useSegments();
  const [temInternet, setTemInternet] = useState<boolean | null>(null);
  const tentouReautenticar = useRef(false);

  useEffect(() => {
    return NetInfo.addEventListener(state => {
      setTemInternet(state.isConnected === true && state.isInternetReachable !== false);
    });
  }, []);

  useEffect(() => {
    if (loading || temInternet === null) return;

    const tela = segments[0];
    if (!temInternet) {
      tentouReautenticar.current = false;
      if (!user && tela !== 'lancamentos-offline') router.replace('/lancamentos-offline');
      return;
    }

    if (tela === 'lancamentos-offline') {
      if (user) router.replace('/');
      else if (!tentouReautenticar.current) {
        tentouReautenticar.current = true;
        refetchUser();
      } else router.replace('/login');
      return;
    }

    if (!user && tela !== 'login' && tela !== 'cadastro') {
      router.replace('/login');
    }
  }, [loading, user, segments, temInternet, refetchUser]);

  useEffect(() => {
    if (!temInternet || !user || !empresa) return;

    const sincronizar = () => sincronizarPendentes(empresa.id).catch(() => {});
    sincronizar();

    const sub = AppState.addEventListener('change', estado => {
      if (estado === 'active') sincronizar();
    });
    return () => sub.remove();
  }, [temInternet, user, empresa]);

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

export default function RootLayout() {
  return (
    <AuthProvider>
      <EmpresaProvider>
        <NavigationContent />
      </EmpresaProvider>
    </AuthProvider>
  );
}
