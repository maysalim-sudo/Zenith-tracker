import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortList } from '../src/lib/listSort.ts';
import type { LibraryItem } from '../src/lib/types.ts';

const item = (tmdbId: number, showName: string, lastWatchedAt: string | null, createdAt: string): LibraryItem => ({
  tmdbId,
  mediaType: 'tv',
  showName,
  posterPath: null,
  status: 'watching',
  progress: { season: 1, episode: 1 },
  lastWatchedAt,
  createdAt,
});

const a = item(1, 'Zoo', '2026-12-01T00:00:00Z', '2026-01-01T00:00:00Z');
const b = item(2, 'Élite', null, '2026-06-01T00:00:00Z');
const c = item(3, 'Dark', '2026-12-05T00:00:00Z', '2026-03-01T00:00:00Z');
const d = item(4, 'Fargo', null, '2026-06-01T00:00:00Z');

test('recent puts the latest watched first, never-watched last in their order', () => {
  assert.deepEqual(sortList([a, b, c, d], 'recent').map((i) => i.tmdbId), [3, 1, 2, 4]);
});

test('added puts the newest addition first and keeps ties stable', () => {
  assert.deepEqual(sortList([a, b, c, d], 'added').map((i) => i.tmdbId), [2, 4, 3, 1]);
});

test('title is alphabetical and Élite sorts with E', () => {
  assert.deepEqual(sortList([a, b, c, d], 'title').map((i) => i.showName), ['Dark', 'Élite', 'Fargo', 'Zoo']);
});

test('sorting does not change the input', () => {
  const input = [a, b, c, d];
  sortList(input, 'title');
  assert.deepEqual(input.map((i) => i.tmdbId), [1, 2, 3, 4]);
});
