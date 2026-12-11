import { StyleSheet } from 'react-native';
import { css } from 'react-native-reanimated';
import { cssEase, font, makeStyles, radius, space, useTheme } from '@/ui/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

interface Props {
  label: string;
  count?: number;
  active?: boolean;
  onPress: () => void;
}

export function Chip({ label, count, active, onPress }: Props) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[motion.chip, { backgroundColor: active ? t.c.accent : t.c.surface2, borderColor: active ? t.c.accent : t.c.fillSelected }]}
    >
      <Text variant="caption" style={{ color: active ? t.c.onAccent : t.c.text, fontFamily: font('700') }}>
        {label}
        {count !== undefined && (
          <Text variant="caption" style={{ color: active ? t.c.onAccent : t.c.textTertiary }}>
            {'  '}
            {count}
          </Text>
        )}
      </Text>
    </PressableScale>
  );
}

/** Small non-interactive label, e.g. "3 left" or "Finale". */
export function Badge({ label, tone = 'teal' }: { label: string; tone?: 'teal' | 'amber' | 'muted' | 'danger' }) {
  const t = useTheme();
  const styles = useStyles();
  const bg = { teal: t.c.accentSoft, amber: t.c.warnSoft, muted: 'rgba(255,255,255,0.07)', danger: t.c.destructiveSoft }[tone];
  const fg = { teal: t.c.accent, amber: t.c.warn, muted: t.c.textSecondary, danger: t.c.destructive }[tone];
  return (
    <Text variant="micro" style={[styles.badge, { backgroundColor: bg, color: fg }]}>
      {label}
    </Text>
  );
}

// Reanimated's StyleSheet: only the styles that carry CSS transitions.
const motion = css.create({
  chip: {
    minHeight: 34,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
    transitionProperty: ['transform', 'backgroundColor'],
    transitionDuration: 150,
    transitionTimingFunction: cssEase.out,
  },
});

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
})
);
