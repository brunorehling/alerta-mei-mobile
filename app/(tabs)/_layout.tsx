import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps } from 'react';
import { View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { Font, FontSize } from '@/constants/theme';
import { useColors } from '@/hooks/use-app-theme';
import '../../global.css';

type FeatherName = ComponentProps<typeof Feather>['name'];

function TabIcon({ name, color, focused, marker }: { name: FeatherName; color: ColorValue; focused: boolean; marker: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          position: 'absolute', top: -9, width: 28, height: 4, borderRadius: 2,
          backgroundColor: focused ? marker : 'transparent',
        }}
      />
      <Feather size={22} name={name} color={color as string} />
    </View>
  );
}

export default function TabLayout() {
  const c = useColors();
  // Altura explícita: o paddingTop somado à altura padrão empurrava os rótulos para baixo da barra do Android
  const insets = useSafeAreaInsets();
  const icon = (name: FeatherName) =>
    function IconeDaAba({ color, focused }: { color: ColorValue; focused: boolean }) {
      return <TabIcon name={name} color={color} focused={focused} marker={c.acento} />;
    };

  return (
    <>
      {/* Cabeçalho sobre o fundo da tela: os ícones da barra de status seguem o tema */}
      <StatusBar style="auto" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: c.text,
          tabBarInactiveTintColor: c.muted,
          tabBarStyle: {
            backgroundColor: c.bg,
            borderTopColor: c.rule,
            borderTopWidth: 1,
            paddingTop: 8,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom + 6,
            elevation: 0,
          },
          tabBarLabelStyle: { fontSize: FontSize.tab, fontFamily: Font.medium },
          sceneStyle: { backgroundColor: c.bg },
          headerShown: false,
          tabBarButton: HapticTab,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icon('home') }} />
        <Tabs.Screen name="lancamentos" options={{ title: 'Lançamentos', tabBarIcon: icon('list') }} />
        <Tabs.Screen name="dre" options={{ title: 'DRE', tabBarIcon: icon('file-text') }} />
        <Tabs.Screen name="alertas" options={{ title: 'Alertas', tabBarIcon: icon('bell') }} />
        <Tabs.Screen name="configuracoes" options={{ title: 'Ajustes', tabBarIcon: icon('sliders') }} />
      </Tabs>
    </>
  );
}
