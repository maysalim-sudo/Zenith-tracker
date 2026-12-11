import { Text as RNText, type TextProps } from 'react-native';
import { useTheme, type TypeToken } from '@/ui/theme';

// Tracker's own variant names, drawn with the family type scale in Inter.
const VARIANT = {
  display: 'pageTitle',
  title: 'sectionTitle',
  heading: 'rowTitle',
  body: 'body',
  bodyStrong: 'label',
  caption: 'meta',
  micro: 'badge',
} as const satisfies Record<string, TypeToken>;

type Variant = keyof typeof VARIANT;
type Tone = 'default' | 'muted' | 'faint' | 'teal' | 'amber' | 'danger' | 'onTeal';

export function Text({
  variant = 'body',
  tone = 'default',
  style,
  ...rest
}: TextProps & { variant?: Variant; tone?: Tone }) {
  const t = useTheme();
  const toneColor: Record<Tone, string> = {
    default: t.c.text,
    muted: t.c.textSecondary,
    faint: t.c.textTertiary,
    teal: t.c.accent,
    amber: t.c.warn,
    danger: t.c.destructive,
    onTeal: t.c.onAccent,
  };
  // Cap Dynamic Type growth so fixed-size cards stay intact at 200% text size.
  return <RNText maxFontSizeMultiplier={1.4} {...rest} style={[t.text[VARIANT[variant]], { color: toneColor[tone] }, style]} />;
}
