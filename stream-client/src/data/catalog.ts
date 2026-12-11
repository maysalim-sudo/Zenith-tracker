// Copied from zenith-client/src/data/catalog.ts — keep the two in step when the API changes.
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { browsePath, type BrowseFilter } from '@/lib/browse';
import { buildSeeds } from '@/lib/seeds';
import { useSettings } from '@/store/settings';
import type { CatalogPage, ForYouPage, LibraryItem, MovieDetails, SeasonDetails, TvDetails } from '@/lib/types';

export type ListName =
  | 'trending'
  | 'trending-tv'
  | 'trending-movies'
  | 'popular-tv'
  | 'top-tv'
  | 'airing-today'
  | 'popular-movies'
  | 'now-playing'
  | 'anime';

const LONG = 30 * 60_000;

/** A list that keeps loading as you scroll (TMDB pages of 20). */
export function useCatalogList(list: ListName) {
  return useInfiniteQuery({
    queryKey: ['catalog', list],
    staleTime: LONG,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => api<CatalogPage>(`/catalog/lists/${list}?page=${pageParam}`, { auth: false, signal }),
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  });
}

/** Browse: any country, genre, type and order, endless like the lists. */
export function useBrowse(filter: BrowseFilter, enabled = true) {
  const adult = useSettings().adultTitles;
  return useInfiniteQuery({
    queryKey: ['browse', filter.type, filter.country, filter.genre, filter.sort, filter.tag ?? null, adult],
    staleTime: LONG,
    enabled,
    initialPageParam: 1,
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam, signal }) => api<CatalogPage>(browsePath(filter, pageParam, adult), { auth: false, signal }),
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  });
}

/** Best match: personal picks from the library (works for guests too: the seeds travel in the body). */
export function useForYou(items: LibraryItem[] | undefined) {
  const { seeds, exclude } = buildSeeds(items ?? [], new Date());
  // Keyed on the seeds only: adding a pick doesn't refetch (the screen hides
  // titles already in the library), and the old list stays up meanwhile.
  const key = seeds.map((s) => `${s.mediaType}:${s.tmdbId}:${s.weight}`).join(',');
  return useInfiniteQuery({
    queryKey: ['for-you', key],
    staleTime: LONG,
    enabled: items !== undefined,
    placeholderData: keepPreviousData,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      api<ForYouPage>(`/catalog/for-you?page=${pageParam}`, { method: 'POST', auth: false, body: { seeds, exclude }, signal }),
    getNextPageParam: (last) => (!last.empty && last.page < last.totalPages ? last.page + 1 : undefined),
  });
}

export function useSearch(query: string, type: 'multi' | 'tv' | 'movie') {
  const q = query.trim();
  const adult = useSettings().adultTitles;
  return useInfiniteQuery({
    queryKey: ['search', type, q, adult],
    enabled: q.length > 0,
    initialPageParam: 1,
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam, signal }) =>
      api<CatalogPage>(`/catalog/search?type=${type}&page=${pageParam}${adult ? '&adult=1' : ''}&q=${encodeURIComponent(q)}`, {
        auth: false,
        signal,
      }),
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  });
}

export function useTv(id: number) {
  return useQuery({
    queryKey: ['tv', id],
    staleTime: LONG,
    enabled: id > 0,
    queryFn: ({ signal }) => api<TvDetails>(`/catalog/tv/${id}`, { auth: false, signal }),
  });
}

export function useSeason(id: number, season: number, enabled = true) {
  return useQuery({
    queryKey: ['season', id, season],
    staleTime: LONG,
    enabled: enabled && id > 0,
    queryFn: ({ signal }) => api<SeasonDetails>(`/catalog/tv/${id}/season/${season}`, { auth: false, signal }),
  });
}

export function useMovie(id: number) {
  return useQuery({
    queryKey: ['movie', id],
    staleTime: LONG,
    enabled: id > 0,
    queryFn: ({ signal }) => api<MovieDetails>(`/catalog/movie/${id}`, { auth: false, signal }),
  });
}
