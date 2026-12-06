import { Image } from 'expo-image';
import { View } from 'react-native';
import { openTitle } from '@/components/nav';
import { poster } from '@/lib/format';
import type { CatalogItem } from '@/lib/types';
import { Press, Skeleton, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

/** A poster (2:3) with the 1-px cover ring, its title under it. */
export function PosterCard({ item, width, onLongPress, caption }: { item: CatalogItem; width: number; onLongPress?: () => void; caption?: string }) {
  const t = useTheme();
  const uri = poster(item.posterPath, 'w342');
  const h = Math.round(width * 1.5);
  return (
    <Press onPress={() => openTitle(item.mediaType, item.tmdbId)} onLongPress={onLongPress} delayLongPress={350} pressedFill={null} accessibilityRole="button" accessibilityLabel={item.title} style={{ width, gap: t.space.sm }}>
      <View style={{ width, height: h, borderRadius: t.radius.art, overflow: 'hidden', backgroundColor: t.c.surface2 }}>
        {uri ? (
          <Image source={{ uri }} style={{ width, height: h }} contentFit="cover" transition={t.reduceMotion ? 0 : t.motion.standard} recyclingKey={uri} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: t.space.sm }}>
            <Txt variant="meta" tone="secondary" center numberOfLines={4}>
              {item.title}
            </Txt>
          </View>
        )}
        <View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: t.radius.art, borderWidth: 1, borderColor: t.c.outline }} />
      </View>
      <View style={{ gap: 2 }}>
        <Txt variant="meta" numberOfLines={1}>
          {item.title}
        </Txt>
        {caption ? (
          <Txt variant="caption" tone="accent" numberOfLines={1}>
            {caption}
          </Txt>
        ) : item.year ? (
          <Txt variant="caption" tone="secondary">
            {[item.mediaType === 'tv' ? 'Series' : 'Movie', item.year].join(' · ')}
          </Txt>
        ) : null}
      </View>
    </Press>
  );
}

export function PosterCardSkeleton({ width }: { width: number }) {
  const t = useTheme();
  return (
    <View style={{ width, gap: t.space.sm }}>
      <Skeleton width={width} height={Math.round(width * 1.5)} radius={t.radius.art} />
      <Skeleton width={width * 0.7} height={12} radius={t.radius.mark} />
    </View>
  );
}
