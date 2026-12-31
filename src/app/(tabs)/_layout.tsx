import Icons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';

import { colors } from '../../theme';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, sceneStyle: { backgroundColor: colors.page } }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Expenses', tabBarIcon: (p) => <Icons name="format-list-bulleted" color={p.color ?? undefined} size={24} /> }}
      />
      <Tabs.Screen
        name="analytics"
        options={{ title: 'Analytics', tabBarIcon: (p) => <Icons name="chart-bar" color={p.color ?? undefined} size={24} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: (p) => <Icons name="cog-outline" color={p.color ?? undefined} size={24} /> }}
      />
    </Tabs>
  );
}
