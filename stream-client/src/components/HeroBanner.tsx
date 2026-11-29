import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Plus, Check } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { backdrop, poster } from '@/lib/format';
import type { CatalogItem, Pick } from '@/lib/types';
import { colors, radius, space, type } from '@/theme';
import { openTitle, play } from './nav';

/**
 * The top of Home: one title, full-bleed. A personal pick ("Because you
 * watched Dark") when there is one, otherwise the top trending title.
 */
export function HeroBanner({
  item,
  label,
  reason,
  inList,
  onAdd,
}: {
  item: CatalogItem | Pick;
  label: string;
  reason?: string;
  inList: boolean;
  onAdd: () => void;
}) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const height = Math.min(560, Math.round(width * 1.15));
  const image = backdrop(item.backdropPath, 'w1280') ?? poster(item.posterPath, 'w500');
  return (
    <Pressable onPress={() => openTitle(item.mediaType, item.tmdbId)} style={{ height }} accessibilityRole="button" accessibilityLabel={`${item.title}, open`}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} /> : null}
      <LinearGradient colors={['rgba(7,9,10,0.55)', 'transparent', 'rgba(7,9,10,0.2)', colors.background]} locations={[0, 0.25, 0.6, 1]} style={StyleSheet.absoluteFill} />
      <Text style={[styles.brand, { top: insets.top + space.md }]}>ZENITH</Text>
      <View style={styles.info}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {item.title.toUpperCase()}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {[reason ? `Because you watched ${reason}` : null, item.year, item.rating ? `★ ${item.rating}` : null].filter(Boolean).join(' · ')}
        </Text>
        <View style={styles.actions}>
          <Pressable onPress={() => play(item.mediaType, item.tmdbId)} style={({ pressed }) => [styles.play, pressed && { opacity: 0.85 }]} accessibilityRole="button">
            <Play size={18} color={colors.onPlay} fill={colors.onPlay} />
            <Text style={styles.playText}>Play</Text>
          </Pressable>
          <Pressable onPress={onAdd} disabled={inList} style={({ pressed }) => [styles.ghost, pressed && { opacity: 0.8 }]} accessibilityRole="button">
            {inList ? <Check size={18} color={colors.text} /> : <Plus size={18} color={colors.text} />}
            <Text style={styles.ghostText}>{inList ? 'In my list' : 'My list'}</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brand: { position: 'absolute', left: space.lg, color: colors.teal, fontSize: 16, fontWeight: '900', letterSpacing: 3 },
  info: { position: 'absolute', left: space.lg, right: space.lg, bottom: space.lg, gap: space.xs },
  label: { color: colors.teal, ...type.label },
  title: { color: colors.text, ...type.hero },
  meta: { color: colors.textMuted, ...type.caption, marginBottom: space.sm },
  actions: { flexDirection: 'row', gap: space.sm },
  play: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: space.xl, borderRadius: radius.sm, backgroundColor: colors.play },
  playText: { color: colors.onPlay, ...type.strong },
  ghost: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: space.lg, borderRadius: radius.sm, backgroundColor: colors.glass },
  ghostText: { color: colors.text, ...type.strong },
});
