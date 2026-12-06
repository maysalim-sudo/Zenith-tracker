import type { MediaType, PlaybackPosition, Pick, UpNextEntry } from './types';

// The home screen's lists, worked out from the library, saved positions and
// personal picks. Pure, so tests run it.

export interface UpNextCardData {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  season?: number;
  episode?: number;
  /** Where you stopped, when you started this episode (or movie). */
  position?: PlaybackPosition;
}

/**
 * One card per title: Up Next's shows first, in their order, each with its
 * position when it's for that next episode; then anything else partly
 * watched (movies too), newest first.
 */
export function mergeUpNext(upNext: UpNextEntry[], recent: PlaybackPosition[]): UpNextCardData[] {
  const cards: UpNextCardData[] = [];
  const seen = new Set<string>();
  for (const e of upNext) {
    if (!e.next) continue;
    const position = recent.find(
      (p) => p.mediaType === 'tv' && p.tmdbId === e.show.tmdbId && p.season === e.next!.season && p.episode === e.next!.episode
    );
    seen.add(`tv:${e.show.tmdbId}`);
    cards.push({
      tmdbId: e.show.tmdbId,
      mediaType: 'tv',
      title: e.show.showName,
      posterPath: e.show.posterPath,
      backdropPath: e.show.backdropPath ?? null,
      season: e.next.season,
      episode: e.next.episode,
      position,
    });
  }
  const rest = [...recent].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  for (const p of rest) {
    const key = `${p.mediaType}:${p.tmdbId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({
      tmdbId: p.tmdbId,
      mediaType: p.mediaType,
      title: '',
      posterPath: null,
      backdropPath: null,
      season: p.season ?? undefined,
      episode: p.episode ?? undefined,
      position: p,
    });
  }
  return cards;
}

/** The banner's pick: one of the top five, a different one each day. */
export function bannerPick(picks: Pick[], day: number): Pick | null {
  if (!picks.length) return null;
  return picks[day % Math.min(5, picks.length)];
}

/** "Because you watched X" rows: picks grouped by reason, the biggest groups first (ties: best pick first). */
export function groupByReason(picks: Pick[], rows = 3): { reason: Pick['reason']; items: Pick[] }[] {
  const groups = new Map<string, { reason: Pick['reason']; items: Pick[]; first: number }>();
  picks.forEach((p, i) => {
    const key = `${p.reason.mediaType}:${p.reason.tmdbId}`;
    const g = groups.get(key) ?? { reason: p.reason, items: [], first: i };
    g.items.push(p);
    groups.set(key, g);
  });
  return [...groups.values()]
    .sort((a, b) => b.items.length - a.items.length || a.first - b.first)
    .slice(0, rows)
    .map(({ reason, items }) => ({ reason, items }));
}

export type HomeRow = 'continue' | 'picks' | 'trending' | 'airing' | 'popularTv' | 'popularMovies' | 'anime' | 'myList';

/**
 * What Home shows, from the user's Home settings and what has data: rows in
 * their chosen order minus hidden and empty ones; the big poster falls back
 * from "continue" to a pick, then to none.
 */
export function planHome(input: {
  rows: HomeRow[];
  hidden: HomeRow[];
  hero: 'continue' | 'pick' | 'hidden';
  hasContinue: boolean;
  hasPick: boolean;
  hasList: boolean;
}): { hero: 'continue' | 'pick' | null; rows: HomeRow[] } {
  const empty = (r: HomeRow) => (r === 'continue' && !input.hasContinue) || (r === 'myList' && !input.hasList);
  const rows = input.rows.filter((r) => !input.hidden.includes(r) && !empty(r));
  let hero: 'continue' | 'pick' | null = null;
  if (input.hero === 'continue') hero = input.hasContinue ? 'continue' : input.hasPick ? 'pick' : null;
  else if (input.hero === 'pick') hero = input.hasPick ? 'pick' : null;
  return { hero, rows };
}
