import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass, Pill, Press, Txt, hexAlpha } from './kit';
import { useTheme } from './theme';

const BAR_H = 64;
const PAD = 6;

/** Space screens leave at the bottom so the floating bar never covers content. */
export function useContentBottomInset(): number {
  const insets = useSafeAreaInsets();
  const t = useTheme();
  return insets.bottom + t.space.md + BAR_H + t.space.lg;
}

/**
 * The floating glass tab bar: at most 440 wide, centred, with the liquid
 * selection pill in the accent under the current tab.
 */
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const [w, setW] = useState(0);
  const routes = state.routes;
  const itemW = w > 0 ? (w - PAD * 2) / routes.length : 0;
  const barW = Math.min(t.size.barMaxWidth, screenW - t.space.lg * 2);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + t.space.md, alignItems: 'center' }}>
      <Glass radius={BAR_H / 2} raised style={{ width: barW, height: BAR_H, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 24, shadowOffset: { width: 0, height: 4 }, elevation: 8 }}>
        <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flex: 1, flexDirection: 'row', padding: PAD }}>
          {itemW > 0 ? <Pill x={state.index * itemW} width={itemW} height={BAR_H - PAD * 2} color={hexAlpha(t.c.accent, 0.18)} style={{ top: PAD, left: PAD }} /> : null}
          {routes.map((route, i) => {
            const { options } = descriptors[route.key];
            const focused = state.index === i;
            const color = focused ? t.c.accent : t.c.textSecondary;
            const label = typeof options.title === 'string' ? options.title : route.name;
            return (
              <Press
                key={route.key}
                pressedFill={null}
                hitStyle={{ flex: 1 }}
                style={{ height: BAR_H - PAD * 2, alignItems: 'center', justifyContent: 'center', gap: 2 }}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
                onPress={() => {
                  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
                }}
                onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
              >
                {options.tabBarIcon?.({ focused, color, size: t.size.icon.lg - 2 })}
                <Txt variant="badge" color={color} numberOfLines={1}>
                  {label}
                </Txt>
              </Press>
            );
          })}
        </View>
      </Glass>
    </View>
  );
}
