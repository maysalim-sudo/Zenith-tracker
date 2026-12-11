import { Text as RNText, type TextProps } from 'react-native';
import { useTheme, type TypeToken } from '../theme';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'onAccent' | 'destructive';

export interface TxtProps extends TextProps {
  variant?: TypeToken;
  tone?: Tone;
  color?: string;
  center?: boolean;
}

/** Every word on screen: Inter at a family size, in an ink colour. */
export function Txt({ variant = 'body', tone = 'primary', color, center, style, ...rest }: TxtProps) {
  const t = useTheme();
  const tones: Record<Tone, string> = {
    primary: t.c.text,
    secondary: t.c.textSecondary,
    tertiary: t.c.textTertiary,
    accent: t.c.accent,
    onAccent: t.c.onAccent,
    destructive: t.c.destructive,
  };
  return (
    <RNText
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[t.text[variant], { color: color ?? tones[tone] }, center && { textAlign: 'center' }, style]}
    />
  );
}
