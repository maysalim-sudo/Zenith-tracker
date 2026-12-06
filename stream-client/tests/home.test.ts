import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bannerPick, groupByReason, mergeUpNext } from '../src/lib/home.ts';
import type { LibraryItem, PlaybackPosition, Pick, UpNextEntry } from '../src/lib/types.ts';

const showItem = (tmdbId: number): LibraryItem => ({
  tmdbId,
  mediaType: 'tv',
  showName: `Show ${tmdbId}`,
  posterPath: null,
  status: 'watching',
  progress: { season: 2, episode: 4 },
});
const entry = (tmdbId: number): UpNextEntry => ({
  show: showItem(tmdbId),
  status: 'watching',
  progress: { season: 2, episode: 4 },
  next: { season: 2, episode: 5, aired: true },
  nextToAir: null,
  remaining: 4,
  totalEpisodes: 10,
  seasonEpisodeCount: 8,
});
const pos = (tmdbId: number, mediaType: 'tv' | 'movie', seconds: number, at: string, season: number | null = 2, episode: number | null = 5): PlaybackPosition => ({
  _id: `${tmdbId}`,
  tmdbId,
  mediaType,
  season: mediaType === 'movie' ? null : season,
  episode: mediaType === 'movie' ? null : episode,
  seconds,
  duration: 3000,
  updatedAt: at,
});

test('a show in Up Next and in recent positions shows once, with its position', () => {
  const cards = mergeUpNext([entry(1)], [pos(1, 'tv', 1920, '2026-11-29T10:00:00Z')]);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].tmdbId, 1);
  assert.equal(cards[0].position?.seconds, 1920);
  assert.deepEqual({ season: cards[0].season, episode: cards[0].episode }, { season: 2, episode: 5 });
});

test('a partly watched movie is added after Up Next, newest first', () => {
  const cards = mergeUpNext([entry(1)], [pos(7, 'movie', 360, '2026-11-28T10:00:00Z'), pos(8, 'movie', 600, '2026-11-29T10:00:00Z')]);
  assert.deepEqual(cards.map((c) => `${c.mediaType}:${c.tmdbId}`), ['tv:1', 'movie:8', 'movie:7']);
});

test('a position for a different episode than Up Next\'s next one is not attached', () => {
  const cards = mergeUpNext([entry(1)], [pos(1, 'tv', 1920, '2026-11-29T10:00:00Z', 1, 3)]);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].position, undefined);
});

const pick = (tmdbId: number, reason: number, score = 1): Pick & { score?: number } => ({
  tmdbId,
  mediaType: 'tv',
  title: `P${tmdbId}`,
  posterPath: null,
  backdropPath: null,
  overview: '',
  year: null,
  rating: score,
  reason: { tmdbId: reason, mediaType: 'tv', name: `Seed ${reason}` },
});

test('the banner rotates daily among the top five picks', () => {
  const picks = [1, 2, 3, 4, 5, 6].map((i) => pick(i, 100));
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((d) => bannerPick(picks, d)?.tmdbId), [1, 2, 3, 4, 5, 1, 2]);
  assert.equal(bannerPick([], 3), null);
  assert.equal(bannerPick(picks.slice(0, 2), 3)?.tmdbId, 2);
});

test('rows are grouped by reason, at most three, the biggest groups first', () => {
  const picks = [pick(1, 10), pick(2, 20), pick(3, 20), pick(4, 30), pick(5, 20), pick(6, 10), pick(7, 40)];
  const rows = groupByReason(picks);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].reason.name, 'Seed 20');
  assert.deepEqual(rows[0].items.map((p) => p.tmdbId), [2, 3, 5]);
  assert.equal(rows[1].reason.name, 'Seed 10');
});

import { planHome } from '../src/lib/home.ts';

const ALL = ['continue', 'picks', 'trending', 'airing', 'popularTv', 'popularMovies', 'anime', 'myList'] as const;
const base = { rows: [...ALL], hidden: [] as (typeof ALL)[number][], hero: 'pick' as const, hasContinue: true, hasPick: true, hasList: true };

test('planHome keeps the chosen order', () => {
  const rows = ['anime', 'continue', 'trending', 'picks', 'airing', 'popularTv', 'popularMovies', 'myList'] as const;
  assert.deepEqual(planHome({ ...base, rows: [...rows] }).rows, [...rows]);
});

test('planHome drops hidden rows and rows with nothing in them', () => {
  const plan = planHome({ ...base, hidden: ['anime', 'airing'], hasContinue: false, hasList: false });
  assert.ok(!plan.rows.includes('anime'));
  assert.ok(!plan.rows.includes('airing'));
  assert.ok(!plan.rows.includes('continue'));
  assert.ok(!plan.rows.includes('myList'));
  assert.ok(plan.rows.includes('trending'));
});

test('a continue hero with nothing to continue falls back to a pick, then to none', () => {
  assert.equal(planHome({ ...base, hero: 'continue', hasContinue: false }).hero, 'pick');
  assert.equal(planHome({ ...base, hero: 'continue', hasContinue: false, hasPick: false }).hero, null);
  assert.equal(planHome({ ...base, hero: 'continue' }).hero, 'continue');
  assert.equal(planHome({ ...base, hero: 'hidden' }).hero, null);
});

test('everything hidden gives an empty home', () => {
  assert.deepEqual(planHome({ ...base, hidden: [...ALL], hero: 'hidden' }), { hero: null, rows: [] });
});
