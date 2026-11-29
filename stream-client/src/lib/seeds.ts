// Copied from zenith-client/src/lib/seeds.ts — keep the two in step when the API changes.
import type { LibraryItem, MediaType } from './types';

// What Best match is built from: the titles you watch, finished or rated
// well, weighted by how much you liked them and how recently you watched.

export interface Seed {
  tmdbId: number;
  mediaType: MediaType;
  weight: number;
  name: string;
}

const RECENT_MS = 30 * 86400000;
/** The server scores with the 20 heaviest seeds, and takes at most 2000 excludes. */
const MAX_SEEDS = 20;
const MAX_EXCLUDE = 2000;

function weightOf(item: LibraryItem, now: Date): number | null {
  const rating = item.rating ?? 0;
  const rated = rating >= 7;
  if (!rated && item.status !== 'watching' && item.status !== 'completed') return null;
  let weight = rating >= 9 ? 3 : rated ? 2 : 1;
  const last = item.lastWatchedAt ? Date.parse(item.lastWatchedAt) : NaN;
  if (now.getTime() - last <= RECENT_MS) weight += 1;
  return weight;
}

export function buildSeeds(items: LibraryItem[], now: Date): { seeds: Seed[]; exclude: { tmdbId: number; mediaType: MediaType }[] } {
  const seeds: Seed[] = [];
  for (const item of items) {
    if (item.status === 'dropped') continue;
    const weight = weightOf(item, now);
    if (weight !== null) seeds.push({ tmdbId: item.tmdbId, mediaType: item.mediaType, weight, name: item.showName });
  }
  seeds.sort((a, b) => b.weight - a.weight);
  return {
    seeds: seeds.slice(0, MAX_SEEDS),
    exclude: items.slice(0, MAX_EXCLUDE).map((i) => ({ tmdbId: i.tmdbId, mediaType: i.mediaType })),
  };
}
