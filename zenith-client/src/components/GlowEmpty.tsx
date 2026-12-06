import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { makeStyles, useTheme } from '@/ui/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

interface Props {
  message: string;
  action: { label: string; onPress: () => void };
}

/** Empty screen: a soft teal glow behind one clear next step. */
export function GlowEmpty({ message, action }: Props) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100" pointerEvents="none">
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="45%" rx="55%" ry="40%">
            <Stop offset="0" stopColor={t.c.accent} stopOpacity={0.2} />
            <Stop offset="1" stopColor={t.c.accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#glow)" />
      </Svg>
      <Text tone="muted" style={styles.message}>
        {message}
      </Text>
      <PressableScale onPress={action.onPress} accessibilityRole="button" style={styles.button}>
        <Ionicons name="add" size={22} color={t.c.text} />
        <Text variant="heading">{action.label}</Text>
      </PressableScale>
    </View>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  wrap: { minHeight: 420, alignItems: 'center', justifyContent: 'center', gap: t.space.lg, paddingHorizontal: t.space.xxl },
  message: { textAlign: 'center', fontSize: 16, lineHeight: 23 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.sm,
    minHeight: 52,
    paddingHorizontal: t.space.xxl,
    borderRadius: t.radius.card,
    borderWidth: 1.5,
    borderColor: t.c.accent,
    backgroundColor: t.c.surface2,
  },
})
);
