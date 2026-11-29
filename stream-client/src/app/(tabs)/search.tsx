import { Search as SearchIcon, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PosterTile } from '@/components/PosterRail';
import { type ListName, useCatalogList, useForYou, useSearch } from '@/data/catalog';
import { useLibrary } from '@/data/library';
import { itemKey } from '@/lib/format';
import type { CatalogItem, Pick } from '@/lib/types';
import { colors, radius, space, type } from '@/theme';

type Chip = 'best' | 'trending' | 'tv' | 'movie';
const CHIPS: { key: Chip; label: string }[] = [
  { key: 'best', label: 'Best match' },
  { key: 'trending', label: 'Trending' },
  { key: 'tv', label: 'TV Shows' },
  { key: 'movie', label: 'Movies' },
];
const LIST_FOR: Record<Exclude<Chip, 'best'>, ListName> = { trending: 'trending', tv: 'trending-tv', movie: 'trending-movies' };
const COLUMNS = 3;

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** The same chips and endless lists as Zenith Tracker's search, as a poster grid. */
export default function Search() {
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState<Chip>('best');
  const debounced = useDebounced(query, 300);
  const searching = debounced.trim().length > 0;
  const { data: library } = useLibrary();
  const owned = useMemo(() => new Set((library ?? []).map((i) => itemKey(i.mediaType, i.tmdbId))), [library]);
  const search = useSearch(debounced, chip === 'tv' || chip === 'movie' ? chip : 'multi');
  const picks = useForYou(library);
  const noPicks = picks.data?.pages[0]?.empty === true || picks.isError;
  const list = useCatalogList(chip === 'best' ? 'trending' : LIST_FOR[chip]);
  const showingPicks = !searching && chip === 'best' && !noPicks;
  const active = searching ? search : showingPicks ? picks : list;
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - space.lg * 2 - space.sm * (COLUMNS - 1)) / COLUMNS);

  const results = useMemo(() => {
    const seen = new Set<string>();
    return ((active.data?.pages ?? []) as { results: (CatalogItem | Pick)[] }[])
      .flatMap((p) => p.results)
      .filter((r) => {
        const k = itemKey(r.mediaType, r.tmdbId);
        if (seen.has(k) || (showingPicks && owned.has(k))) return false;
        seen.add(k);
        return true;
      });
  }, [active.data, showingPicks, owned]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.field}>
        <SearchIcon size={18} color={colors.textMuted} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search shows, anime, movies…"
          placeholderTextColor={colors.textFaint}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear">
            <X size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.chips}>
        {CHIPS.map((c) => (
          <Pressable key={c.key} onPress={() => setChip(c.key)} style={[styles.chip, chip === c.key && styles.chipOn]} accessibilityRole="button">
            <Text style={[styles.chipText, chip === c.key && { color: colors.onTeal }]}>{c.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {chip === 'best' && noPicks && !searching ? <Text style={styles.hint}>Add a few shows to My list to get picks for you. Trending for now.</Text> : null}
      {active.isLoading ? (
        <ActivityIndicator color={colors.teal} style={{ marginTop: space.xl }} />
      ) : (
        <FlatList
          data={results}
          numColumns={COLUMNS}
          keyExtractor={(r) => itemKey(r.mediaType, r.tmdbId)}
          columnWrapperStyle={{ gap: space.sm }}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.sm, paddingBottom: space.xxl * 2 }}
          keyboardDismissMode="on-drag"
          onEndReachedThreshold={1.5}
          onEndReached={() => active.hasNextPage && !active.isFetchingNextPage && active.fetchNextPage()}
          ListFooterComponent={active.isFetchingNextPage ? <ActivityIndicator color={colors.teal} style={{ margin: space.lg }} /> : undefined}
          ListEmptyComponent={searching ? <Text style={styles.hint}>Nothing for “{debounced}”.</Text> : undefined}
          renderItem={({ item }) => (
            <View style={{ width: tile }}>
              <PosterTile item={item} width={tile} />
              {showingPicks && 'reason' in item ? (
                <Text style={styles.reason} numberOfLines={1}>
                  {(item as Pick).reason.name}
                </Text>
              ) : null}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  field: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginHorizontal: space.lg, marginTop: space.md, paddingHorizontal: space.md, height: 46, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  input: { flex: 1, color: colors.text, fontSize: 16 },
  chips: { gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md },
  chip: { height: 34, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.teal },
  chipText: { color: colors.text, ...type.caption, fontWeight: '800' },
  hint: { color: colors.textMuted, ...type.caption, marginHorizontal: space.lg, marginBottom: space.sm },
  reason: { color: colors.teal, fontSize: 10, fontWeight: '700', marginTop: 4 },
});
