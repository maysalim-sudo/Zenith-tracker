import { useTheme } from '../theme';
import { Press } from './Press';
import { Txt } from './Text';

/** Drawn 34, touchable 48. Selected takes the accent. */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      hitSlop={(t.size.touch - t.size.chip) / 2}
      style={{
        height: t.size.chip,
        paddingHorizontal: t.space.md,
        borderRadius: t.radius.pill,
        justifyContent: 'center',
        backgroundColor: selected ? t.c.accent : t.c.fillControl,
      }}
    >
      <Txt variant="meta" color={selected ? t.c.onAccent : t.c.text}>
        {label}
      </Txt>
    </Press>
  );
}
