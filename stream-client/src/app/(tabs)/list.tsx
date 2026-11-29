import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PosterTile } from '@/components/PosterRail';
import { STATUSES } from '@/components/StatusPicker';
import { useLibrary } from '@/data/library';
import { itemKey, STATUS_LABEL } from '@/lib/format';
import type { CatalogItem, LibraryItem, Status } from '@/lib/types';
import { colors, radius, space, type } from '@/theme';

const COLUMNS = 3;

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

/** Your Zenith library, by status: the same six as Zenith Tracker. */
export default function MyList() {
  const { data, isLoading } = useLibrary();
  const [status, setStatus] = useState<Status>('watching');
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - space.lg * 2 - space.sm * (COLUMNS - 1)) / COLUMNS);
  const counts = useMemo(() => {
    const c: Partial<Record<Status, number>> = {};
    for (const i of data ?? []) c[i.status] = (c[i.status] ?? 0) + 1;
    return c;
  }, [data]);
  const items = useMemo(() => (data ?? []).filter((i) => i.status === status), [data, status]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.heading}>My list</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.chips}>
        {STATUSES.map((s) => (
          <Pressable key={s} onPress={() => setStatus(s)} style={[styles.chip, s === status && styles.chipOn]} accessibilityRole="button">
            <Text style={[styles.chipText, s === status && { color: colors.onTeal }]}>
              {STATUS_LABEL[s]}
              {counts[s] ? ` ${counts[s]}` : ''}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {isLoading ? (
        <ActivityIndicator color={colors.teal} style={{ marginTop: space.xl }} />
      ) : (
        <FlatList
          data={items}
          numColumns={COLUMNS}
          keyExtractor={(i) => itemKey(i.mediaType, i.tmdbId)}
          columnWrapperStyle={{ gap: space.sm }}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.sm, paddingBottom: space.xxl * 2 }}
          ListEmptyComponent={<Text style={styles.empty}>Nothing here yet.</Text>}
          renderItem={({ item }) => (
            <View style={{ width: tile }}>
              <PosterTile item={asCatalog(item)} width={tile} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  heading: { color: colors.text, ...type.title, marginHorizontal: space.lg, marginTop: space.md },
  chips: { gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md },
  chip: { height: 34, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.teal },
  chipText: { color: colors.text, ...type.caption, fontWeight: '800' },
  empty: { color: colors.textMuted, ...type.body, textAlign: 'center', marginTop: space.xxl },
});
