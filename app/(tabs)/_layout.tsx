import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { HapticTab } from '@/components/haptic-tab';
import { FontSize, Palette } from '@/constants/theme';
import '../../global.css';

export default function TabLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Palette.text,
          tabBarInactiveTintColor: Palette.faint,
          tabBarStyle: {
            backgroundColor: Palette.bg,
            borderTopColor: Palette.hairline,
            borderTopWidth: 1,
            paddingTop: 8,
            elevation: 0,
          },
          tabBarLabelStyle: { fontSize: FontSize.tab },
          sceneStyle: { backgroundColor: Palette.bg },
          headerShown: false,
          tabBarButton: HapticTab,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Início',
            tabBarIcon: ({ color }) => <Feather size={22} name="home" color={color} />,
          }}
        />
        <Tabs.Screen
          name="lancamentos"
          options={{
            title: 'Lançamentos',
            tabBarIcon: ({ color }) => <Feather size={22} name="list" color={color} />,
          }}
        />
        <Tabs.Screen
          name="dre"
          options={{
            title: 'DRE',
            tabBarIcon: ({ color }) => <Feather size={22} name="file-text" color={color} />,
          }}
        />
        <Tabs.Screen
          name="alertas"
          options={{
            title: 'Alertas',
            tabBarIcon: ({ color }) => <Feather size={22} name="bell" color={color} />,
          }}
        />
        <Tabs.Screen
          name="configuracoes"
          options={{
            title: 'Ajustes',
            tabBarIcon: ({ color }) => <Feather size={22} name="settings" color={color} />,
          }}
        />
      </Tabs>
    </>
  );
}
