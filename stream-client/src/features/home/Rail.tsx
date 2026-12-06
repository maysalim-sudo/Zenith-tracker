import { FlatList, View } from 'react-native';
import type { CatalogItem } from '@/lib/types';
import { Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';
import { PosterCard, PosterCardSkeleton } from './PosterCard';

/** A titled shelf of posters, 150 wide, so two whole cards and the edge of a third show. */
export function Rail({ title, items, loading, onEnd }: { title: string; items: CatalogItem[]; loading?: boolean; onEnd?: () => void }) {
  const t = useTheme();
  const w = t.size.shelfCard - 30;
  if (!items.length && !loading) return null;
  return (
    <View style={{ gap: t.space.md }}>
      <Txt variant="sectionTitle" style={{ marginHorizontal: t.space.lg }} numberOfLines={1} accessibilityRole="header">
        {title}
      </Txt>
      {items.length ? (
        <FlatList
          horizontal
          data={items}
          keyExtractor={(i) => `${i.mediaType}:${i.tmdbId}`}
          renderItem={({ item }) => <PosterCard item={item} width={w} />}
          contentContainerStyle={{ paddingHorizontal: t.space.lg, gap: t.space.md }}
          showsHorizontalScrollIndicator={false}
          onEndReachedThreshold={2}
          onEndReached={onEnd}
          initialNumToRender={5}
          windowSize={5}
        />
      ) : (
        <View style={{ flexDirection: 'row', gap: t.space.md, paddingHorizontal: t.space.lg, overflow: 'hidden' }}>
          {[0, 1, 2].map((i) => (
            <PosterCardSkeleton key={i} width={w} />
          ))}
        </View>
      )}
    </View>
  );
}
