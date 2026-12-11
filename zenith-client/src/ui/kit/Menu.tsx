import type React from 'react';
import { useRef, useState, type ReactElement } from 'react';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Txt } from './Text';

export interface MenuItem {
  label: string;
  icon?: IconName;
  onPress: () => void;
  destructive?: boolean;
  selected?: boolean;
}

/**
 * A menu that hangs from its button and grows from it: 240 wide, radius 26,
 * rows 44 with icons trailing. Tap outside closes it.
 */
export function Menu({ items, trigger }: { items: MenuItem[]; trigger: (open: () => void) => ReactElement }) {
  const t = useTheme();
  const anchor = useRef<React.ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<{ x: number; y: number; h: number } | null>(null);
  const { width, height } = useWindowDimensions();
  const W = 240;
  const open = () => anchor.current?.measureInWindow((x: number, y: number, _w: number, h: number) => setAt({ x, y, h }));
  const close = () => setAt(null);
  const below = at ? at.y + at.h + 4 + items.length * 44 + 16 < height : true;
  return (
    <>
      <View ref={anchor} collapsable={false}>
        {trigger(open)}
      </View>
      <Modal visible={!!at} transparent animationType="none" onRequestClose={close} supportedOrientations={['portrait', 'landscape']}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close menu" />
        {at ? (
          <Animated.View
            entering={t.reduceMotion ? undefined : ZoomIn.springify().damping(t.motion.popup.damping).stiffness(t.motion.popup.stiffness)}
            exiting={FadeOut.duration(t.motion.fast)}
            accessibilityRole="menu"
            style={{
              position: 'absolute',
              width: W,
              left: Math.min(Math.max(t.space.sm, at.x), width - W - t.space.sm),
              ...(below ? { top: at.y + at.h + 4 } : { bottom: height - at.y + 4 }),
              borderRadius: t.radius.menu,
              backgroundColor: t.c.surface3,
              paddingVertical: t.space.sm,
              shadowColor: '#000',
              shadowOpacity: 0.3,
              shadowRadius: 24,
              elevation: 12,
            }}
          >
            {items.map((item) => (
              <Press
                key={item.label}
                scaleTo={1}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: !!item.selected }}
                onPress={() => {
                  close();
                  item.onPress();
                }}
                style={{ height: 44, marginHorizontal: t.space.sm, paddingHorizontal: t.space.md, borderRadius: t.radius.menuRow, flexDirection: 'row', alignItems: 'center' }}
              >
                <Txt variant="label" style={{ flex: 1 }} color={item.destructive ? t.c.destructive : item.selected ? t.c.accent : t.c.text} numberOfLines={1}>
                  {item.label}
                </Txt>
                {item.icon ? <Icon name={item.icon} size={t.size.icon.md} color={item.destructive ? t.c.destructive : item.selected ? t.c.accent : t.c.textSecondary} /> : null}
              </Press>
            ))}
          </Animated.View>
        ) : null}
      </Modal>
    </>
  );
}
