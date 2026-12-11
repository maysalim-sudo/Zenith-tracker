import { Play } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { FadeInRight, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Glass, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

/** "Up next in 6 s" at the end of an episode: Play now, or Cancel to stay. */
export function UpNextCard({ code, seconds, onPlay, onCancel }: { code: string; seconds: number; onPlay: () => void; onCancel: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={t.reduceMotion ? undefined : FadeInRight.duration(t.motion.standard)}
      exiting={FadeOut.duration(t.motion.fast)}
      accessibilityLiveRegion="polite"
      style={{ position: 'absolute', right: Math.max(insets.right, t.space.xxl), bottom: t.space.xxl + 56, width: 300, zIndex: 200 }}
    >
      <Glass radius={t.radius.panel} raised style={{ padding: t.space.lg, gap: t.space.md }}>
        <View style={{ gap: 2 }}>
          <Txt variant="badge" tone="accent">
            Up next · {code}
          </Txt>
          <Txt variant="rowTitle">Starts in {seconds} s</Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: t.space.sm }}>
          <Button compact variant="primary" icon={Play} label="Play now" onPress={onPlay} style={{ flex: 1 }} />
          <Button compact variant="secondary" label="Cancel" onPress={onCancel} />
        </View>
      </Glass>
    </Animated.View>
  );
}
