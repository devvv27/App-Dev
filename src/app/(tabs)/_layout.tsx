import Icons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { colors } from '../../theme';

type IconProps = ComponentProps<typeof Icons>;
// The tab bar's colour type is wider than the icon's, though it always passes a plain colour.
const icon = (name: IconProps['name'], color: ColorValue) => (
  <Icons name={name} color={color as IconProps['color']} size={24} />
);

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, sceneStyle: { backgroundColor: colors.page } }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Expenses', tabBarIcon: (p) => icon('format-list-bulleted', p.color) }}
      />
      <Tabs.Screen
        name="analytics"
        options={{ title: 'Analytics', tabBarIcon: (p) => icon('chart-bar', p.color) }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: (p) => icon('cog-outline', p.color) }}
      />
    </Tabs>
  );
}
