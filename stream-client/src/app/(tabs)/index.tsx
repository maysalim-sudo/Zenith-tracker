import { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HeroBanner } from '@/components/HeroBanner';
import { PosterRail } from '@/components/PosterRail';
import { UpNextRail } from '@/components/UpNextRail';
import { type ListName, useCatalogList, useForYou } from '@/data/catalog';
import { useLibrary, useLibraryActions, useUpNext } from '@/data/library';
import { useRecentPositions } from '@/data/positions';
import { itemKey } from '@/lib/format';
import { bannerPick, groupByReason, mergeUpNext } from '@/lib/home';
import type { CatalogItem } from '@/lib/types';
import { toast } from '@/store/toast';
import { colors, space, type } from '@/theme';

/**
 * Home, top to bottom: a pick for you (the banner), your next episodes ready
 * to play or resume, "Because you watched…" rows, then endless Trending,
 * Anime and Popular movies.
 */
export default function Home() {
  const library = useLibrary();
  const upNext = useUpNext();
  const recent = useRecentPositions();
  const picks = useForYou(library.data);
  const trending = useCatalogList('trending');

  const owned = useMemo(() => new Set((library.data ?? []).map((i) => itemKey(i.mediaType, i.tmdbId))), [library.data]);
  // Picks never show what's already in My list (one added a moment ago included).
  const pickList = useMemo(() => (picks.data?.pages ?? []).flatMap((p) => p.results).filter((p) => !owned.has(itemKey(p.mediaType, p.tmdbId))), [picks.data, owned]);
  const noPicks = picks.data?.pages[0]?.empty === true || picks.isError;
  const trendingList = flat(trending.data?.pages);
  const day = Math.floor(Date.now() / 86400000);
  const bannerPickToday = bannerPick(pickList, day);
  const banner: CatalogItem | null = bannerPickToday ?? trendingList[0] ?? null;
  const cards = useMemo(() => mergeUpNext([...(upNext.data?.watching ?? [])], recent.data ?? []), [upNext.data, recent.data]);
  const rows = useMemo(() => groupByReason(pickList), [pickList]);
  const { add } = useLibraryActions();

  const addToList = (item: CatalogItem) =>
    add.mutate(
      { tmdbId: item.tmdbId, mediaType: item.mediaType, status: 'plan_to_watch' },
      { onSuccess: () => toast.success(`Added ${item.title} to My list`) }
    );

  const refreshing = library.isRefetching || upNext.isRefetching;
  const refresh = () => {
    void library.refetch();
    void upNext.refetch();
    void recent.refetch();
    void picks.refetch();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: space.xxl * 2 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.teal} />}>
      {banner ? (
        <HeroBanner
          item={banner}
          label={bannerPickToday ? 'PICKED FOR YOU' : 'TRENDING NOW'}
          reason={bannerPickToday?.reason.name}
          inList={owned.has(itemKey(banner.mediaType, banner.tmdbId))}
          onAdd={() => addToList(banner)}
        />
      ) : (
        <View style={{ height: 320 }} />
      )}
      {noPicks ? <Text style={styles.hint}>Add a few shows to My list to get picks for you.</Text> : null}

      <UpNextRail cards={cards} />

      {rows.map((row) => (
        <PosterRail key={`${row.reason.mediaType}:${row.reason.tmdbId}`} title={`Because you watched ${row.reason.name}`} items={row.items} />
      ))}

      <EndlessRail title="Trending" list="trending" />
      <EndlessRail title="Anime" list="anime" />
      <EndlessRail title="Popular movies" list="popular-movies" />
    </ScrollView>
  );
}

function flat<T extends { results: CatalogItem[] }>(pages: T[] | undefined): CatalogItem[] {
  const seen = new Set<string>();
  return (pages ?? []).flatMap((p) => p.results).filter((i) => {
    const k = itemKey(i.mediaType, i.tmdbId);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function EndlessRail({ title, list }: { title: string; list: ListName }) {
  const q = useCatalogList(list);
  return (
    <PosterRail
      title={title}
      items={flat(q.data?.pages)}
      onEnd={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  hint: { color: colors.textMuted, ...type.caption, marginHorizontal: space.lg, marginTop: space.sm },
});
