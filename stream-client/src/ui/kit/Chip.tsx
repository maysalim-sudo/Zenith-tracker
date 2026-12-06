import { useTheme } from '../theme';
import { Press } from './Press';
import { Txt } from './Text';

/** Drawn 34, touchable 48. Selected takes the accent. */
/** On a poster-tinted page, pass that page's accent and ink so the chip matches it. */
export function Chip({ label, selected, onPress, accent, onAccent }: { label: string; selected?: boolean; onPress?: () => void; accent?: string; onAccent?: string }) {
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
        backgroundColor: selected ? (accent ?? t.c.accent) : t.c.fillControl,
      }}
    >
      <Txt variant="meta" color={selected ? (onAccent ?? t.c.onAccent) : t.c.text}>
        {label}
      </Txt>
    </Press>
  );
}
