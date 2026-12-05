import {
  Archivo_400Regular,
  Archivo_500Medium,
  Archivo_600SemiBold,
  Archivo_700Bold,
} from '@expo-google-fonts/archivo';
import { ArchivoNarrow_600SemiBold, ArchivoNarrow_700Bold } from '@expo-google-fonts/archivo-narrow';
import NetInfo from '@react-native-community/netinfo';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { NavigationBar } from 'expo-navigation-bar';
import { Stack, router, useSegments } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import 'react-native-reanimated';
import '../global.css';

import { DarkColors, LightColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AssinaturaProvider } from '../contexts/AssinaturaContext';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { EmpresaProvider, useEmpresa } from '../contexts/empresaContext';
import { sincronizarPendentes } from '../services/sincronizacao';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync().catch(() => {});

const navTheme = (dark: boolean) => {
  const base = dark ? DarkTheme : DefaultTheme;
  const c = dark ? DarkColors : LightColors;
  return {
    ...base,
    colors: { ...base.colors, primary: c.text, background: c.bg, card: c.surface, text: c.text, border: c.rule },
  };
};

const TELAS_PUBLICAS = ['login', 'cadastro', 'esqueci-senha', 'recuperar-senha', 'termos', 'privacidade'];

function NavigationContent() {
  const colorScheme = useColorScheme();
  const { user, loading, refetchUser } = useAuth();
  const { empresa } = useEmpresa();
  const segments = useSegments();
  const [temInternet, setTemInternet] = useState<boolean | null>(null);
  const tentouReautenticar = useRef(false);

  // Fundo da janela nativa: é ele que aparece atrás da barra de botões do Android
  // (sem o contraste do sistema). Sem isso fica branco, mesmo no tema escuro.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colorScheme === 'dark' ? DarkColors.bg : LightColors.bg).catch(() => {});
  }, [colorScheme]);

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
      if (tela !== 'lancamentos-offline') router.replace('/lancamentos-offline');
      return;
    }

    if (tela === 'lancamentos-offline') {
      if (user) router.replace('/');
      else if (!tentouReautenticar.current) {
        // Se continuar sem usuário, o `user` não muda e este efeito não roda de novo:
        // por isso a ida para o login fica aqui, no resultado da tentativa.
        tentouReautenticar.current = true;
        refetchUser().then(u => {
          if (!u) router.replace('/login');
        });
      }
      return;
    }

    if (!user && !TELAS_PUBLICAS.includes(tela)) {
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

  const pronto = !loading && temInternet !== null;
  useEffect(() => {
    if (pronto) SplashScreen.hideAsync().catch(() => {});
  }, [pronto]);

  if (!pronto) return null;

  return (
    <ThemeProvider value={navTheme(colorScheme === 'dark')}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="cadastro" options={{ headerShown: false }} />
        <Stack.Screen name="esqueci-senha" options={{ headerShown: false }} />
        <Stack.Screen name="recuperar-senha" options={{ headerShown: false }} />
        <Stack.Screen name="trocar-senha" options={{ headerShown: false }} />
        <Stack.Screen name="cadastro-empresa" options={{ headerShown: false }} />
        <Stack.Screen name="lancamentos-offline" options={{ headerShown: false }} />
        <Stack.Screen name="open-finance" options={{ headerShown: false }} />
        <Stack.Screen name="das" options={{ headerShown: false }} />
        <Stack.Screen name="termos" options={{ headerShown: false }} />
        <Stack.Screen name="privacidade" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
      {/* Barra de botões do Android escondida: aparece ao puxar a borda de baixo e some sozinha */}
      <NavigationBar hidden style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontesProntas, erroFontes] = useFonts({
    Archivo_400Regular,
    Archivo_500Medium,
    Archivo_600SemiBold,
    Archivo_700Bold,
    ArchivoNarrow_600SemiBold,
    ArchivoNarrow_700Bold,
  });

  if (!fontesProntas && !erroFontes) return null;

  return (
    <AuthProvider>
      <AssinaturaProvider>
        <EmpresaProvider>
          <NavigationContent />
        </EmpresaProvider>
      </AssinaturaProvider>
    </AuthProvider>
  );
}
