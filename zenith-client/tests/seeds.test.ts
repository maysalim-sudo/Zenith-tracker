import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSeeds } from '../src/lib/seeds.ts';
import type { LibraryItem } from '../src/lib/types.ts';

const NOW = new Date('2026-11-29T12:00:00Z');
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86400000).toISOString();
const item = (tmdbId: number, extra: Partial<LibraryItem>): LibraryItem => ({
  tmdbId,
  mediaType: 'tv',
  showName: `Show ${tmdbId}`,
  posterPath: null,
  status: 'watching',
  progress: { season: 1, episode: 0 },
  ...extra,
});

test('a 9 watched 3 days ago weighs 4, named after the show', () => {
  const { seeds } = buildSeeds([item(1, { rating: 9, lastWatchedAt: daysAgo(3), status: 'completed' })], NOW);
  assert.deepEqual(seeds, [{ tmdbId: 1, mediaType: 'tv', weight: 4, name: 'Show 1' }]);
});

test('plan to watch with no rating is not a seed, but is excluded', () => {
  const { seeds, exclude } = buildSeeds([item(2, { status: 'plan_to_watch' })], NOW);
  assert.deepEqual(seeds, []);
  assert.deepEqual(exclude, [{ tmdbId: 2, mediaType: 'tv' }]);
});

test('a dropped title is excluded and never a seed', () => {
  const { seeds, exclude } = buildSeeds([item(3, { status: 'dropped', lastWatchedAt: daysAgo(1) })], NOW);
  assert.deepEqual(seeds, []);
  assert.equal(exclude.length, 1);
});

test('completed and rated 7 weighs 2; watched long ago adds nothing', () => {
  const { seeds } = buildSeeds([item(4, { status: 'completed', rating: 7, lastWatchedAt: daysAgo(90), mediaType: 'movie' })], NOW);
  assert.deepEqual(seeds, [{ tmdbId: 4, mediaType: 'movie', weight: 2, name: 'Show 4' }]);
});

test('a paused title rated 8 is a seed through its rating', () => {
  const { seeds } = buildSeeds([item(5, { status: 'paused', rating: 8 })], NOW);
  assert.equal(seeds[0].weight, 2);
});

// Review I1: the server takes at most 200 seeds and 2000 excludes; it only uses the top 20 seeds.
test('only the 20 heaviest seeds are sent, heaviest first', () => {
  const items = Array.from({ length: 250 }, (_, i) => item(i + 1, { status: 'completed', rating: i === 0 ? 10 : undefined }));
  const { seeds } = buildSeeds(items, NOW);
  assert.equal(seeds.length, 20);
  assert.equal(seeds[0].tmdbId, 1);
  assert.equal(seeds[0].weight, 3);
});

test('a huge library still sends at most 2000 excludes', () => {
  const items = Array.from({ length: 2500 }, (_, i) => item(i + 1, { status: 'plan_to_watch' }));
  assert.equal(buildSeeds(items, NOW).exclude.length, 2000);
});
