import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { useTheme } from '../theme';
import { Pill } from './Pill';
import { Press } from './Press';
import { Txt } from './Text';

/** Surface-3 track (radius 10, padding 4), white thumb with a black label; 48 to touch. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const pad = 4;
  const segW = w > 0 ? (w - pad * 2) / options.length : 0;
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const h = t.size.touch - pad * 2;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', height: t.size.touch, padding: pad, borderRadius: t.radius.control, backgroundColor: t.c.surface3 }}
    >
      {segW > 0 ? <Pill x={index * segW} width={segW} height={h} color="#FFFFFF" style={{ top: pad, left: pad, borderRadius: t.radius.control - pad }} /> : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Press
            key={o.value}
            onPress={() => onChange(o.value)}
            pressedFill={null}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            hitStyle={{ flex: 1 }}
            style={{ height: h, alignItems: 'center', justifyContent: 'center' }}
          >
            <Txt variant="meta" color={selected ? '#000000' : t.c.text} numberOfLines={1}>
              {o.label}
            </Txt>
          </Press>
        );
      })}
    </View>
  );
}
