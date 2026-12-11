import { Library } from 'lucide-react-native';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STATUSES, StatusPicker } from '@/components/StatusPicker';
import { useLibrary, useLibraryActions } from '@/data/library';
import { PosterCard, PosterCardSkeleton } from '@/features/home/PosterCard';
import { useGrid } from '@/features/home/useGrid';
import { useRemoveWithUndo } from '@/features/list/useRemoveWithUndo';
import { itemKey, STATUS_LABEL } from '@/lib/format';
import { sortList } from '@/lib/listSort';
import type { CatalogItem, LibraryItem, Status } from '@/lib/types';
import { usePendingRemovals } from '@/store/pendingRemoval';
import { useSettings } from '@/store/settings';
import { Chip, EmptyState, Txt } from '@/ui/kit';
import { useContentBottomInset } from '@/ui/TabBar';
import { useTheme } from '@/ui/theme';

const asCatalog = (i: LibraryItem): CatalogItem => ({
  tmdbId: i.tmdbId,
  mediaType: i.mediaType,
  title: i.showName,
  posterPath: i.posterPath,
  backdropPath: i.backdropPath ?? null,
  overview: '',
  year: i.year ?? null,
  rating: null,
  isAnime: i.isAnime,
});

/** Your Zenith library by status (the same six as Zenith Tracker). Long-press a poster to change or remove it. */
export default function MyList() {
  const t = useTheme();
  const bottom = useContentBottomInset();
  const grid = useGrid();
  const { listSort } = useSettings();
  const { data, isLoading } = useLibrary();
  const { update } = useLibraryActions();
  const removeWithUndo = useRemoveWithUndo();
  const pending = usePendingRemovals();
  const [status, setStatus] = useState<Status>('watching');
  const [editing, setEditing] = useState<LibraryItem | null>(null);

  const visible = useMemo(() => (data ?? []).filter((i) => !pending.has(itemKey(i.mediaType, i.tmdbId))), [data, pending]);
  const counts = useMemo(() => {
    const c: Partial<Record<Status, number>> = {};
    for (const i of visible) c[i.status] = (c[i.status] ?? 0) + 1;
    return c;
  }, [visible]);
  const items = useMemo(() => sortList(visible.filter((i) => i.status === status), listSort), [visible, status, listSort]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.c.page }} edges={['top']}>
      <Txt variant="largeTitle" accessibilityRole="header" style={{ marginHorizontal: grid.gutter, marginTop: t.space.sm }}>
        My List
      </Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: t.space.sm, paddingHorizontal: grid.gutter, paddingVertical: t.space.md }}>
        {STATUSES.map((s) => (
          <Chip key={s} selected={s === status} onPress={() => setStatus(s)} label={counts[s] ? `${STATUS_LABEL[s]} ${counts[s]}` : STATUS_LABEL[s]} />
        ))}
      </ScrollView>
      {isLoading ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: grid.gap, paddingHorizontal: grid.gutter }}>
          {Array.from({ length: grid.columns * 2 }, (_, i) => (
            <PosterCardSkeleton key={i} width={grid.card} />
          ))}
        </View>
      ) : (
        <FlatList
          key={grid.columns}
          data={items}
          numColumns={grid.columns}
          keyExtractor={(i) => itemKey(i.mediaType, i.tmdbId)}
          columnWrapperStyle={{ gap: grid.gap }}
          contentContainerStyle={{ paddingHorizontal: grid.gutter, gap: t.space.xl, paddingBottom: bottom }}
          ListEmptyComponent={
            <EmptyState
              icon={Library}
              title={`Nothing in ${STATUS_LABEL[status]}`}
              message={status === 'watching' ? 'Shows you start show up here, and in Zenith Tracker too.' : 'Long-press a poster in another group to move it here.'}
              action={status === 'watching' ? { label: 'Find something', onPress: () => router.navigate('/search') } : undefined}
            />
          }
          renderItem={({ item }) => <PosterCard item={asCatalog(item)} width={grid.card} onLongPress={() => setEditing(item)} />}
        />
      )}
      {editing ? (
        <StatusPicker
          visible
          title={editing.showName}
          current={editing.status}
          onClose={() => setEditing(null)}
          onPick={(s) => {
            update.mutate({ item: editing, patch: { status: s } });
            setEditing(null);
          }}
          onRemove={() => {
            removeWithUndo(editing);
            setEditing(null);
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}
