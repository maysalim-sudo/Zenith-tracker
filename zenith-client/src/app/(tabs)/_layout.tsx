import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { TabBar, useContentBottomInset } from '@/ui/TabBar';
import { useTheme } from '@/ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Search lives behind the + button on every tab rather than in its own tab.
const TABS: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: 'Up Next', icon: 'play-circle-outline', iconActive: 'play-circle' },
  { name: 'upcoming', title: 'Upcoming', icon: 'calendar-clear-outline', iconActive: 'calendar-clear' },
  { name: 'library', title: 'Library', icon: 'albums-outline', iconActive: 'albums' },
  { name: 'profile', title: 'Profile', icon: 'person-circle-outline', iconActive: 'person-circle' },
];

export default function TabsLayout() {
  const { c, space } = useTheme();
  // Tab screens end just above the floating bar, so nothing hides under it.
  const bottom = useContentBottomInset() - space.lg;
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // Tabs are peers: switching is instant, never a slide.
        animation: 'none',
        sceneStyle: { backgroundColor: c.page, paddingBottom: bottom },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ focused, color, size }) => <Ionicons name={focused ? t.iconActive : t.icon} size={size} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
