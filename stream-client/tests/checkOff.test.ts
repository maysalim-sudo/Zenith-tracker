import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkOffDecision, undoPlan } from '../src/lib/checkOff.ts';
import type { LibraryItem } from '../src/lib/types.ts';

const show = (season: number, episode: number, extra: Partial<LibraryItem> = {}): LibraryItem => ({
  tmdbId: 1,
  mediaType: 'tv',
  showName: 'Show',
  posterPath: null,
  status: 'watching',
  progress: { season, episode },
  ...extra,
});
const seasons = { 1: 10, 2: 8 };
const ep = (season: number, episode: number) => ({ type: 'tv' as const, season, episode });

test('the very next episode is checked off by itself', () => {
  assert.deepEqual(checkOffDecision(show(1, 3), ep(1, 4), seasons), { kind: 'auto' });
});

test('the next episode can be the first of the next season', () => {
  assert.deepEqual(checkOffDecision(show(1, 10), ep(2, 1), seasons), { kind: 'auto' });
});

test('nothing watched yet: S1 E1 is the next one', () => {
  assert.deepEqual(checkOffDecision(show(1, 0), ep(1, 1), seasons), { kind: 'auto' });
});

test('jumping ahead asks first', () => {
  assert.deepEqual(checkOffDecision(show(1, 2), ep(2, 1), seasons), { kind: 'ask', upTo: { season: 2, episode: 1 } });
});

test('an episode already watched changes nothing', () => {
  assert.deepEqual(checkOffDecision(show(2, 3), ep(1, 9), seasons), { kind: 'none' });
  assert.deepEqual(checkOffDecision(show(2, 3), ep(2, 3), seasons), { kind: 'none' });
});

test('an untracked show: S1 E1 is automatic, anything else asks', () => {
  assert.deepEqual(checkOffDecision(null, ep(1, 1), seasons), { kind: 'auto' });
  assert.deepEqual(checkOffDecision(null, ep(3, 2), seasons), { kind: 'ask', upTo: { season: 3, episode: 2 } });
});

test('a dropped show on its exact next episode is still automatic', () => {
  assert.deepEqual(checkOffDecision(show(1, 3, { status: 'dropped' }), ep(1, 4), seasons), { kind: 'auto' });
});

test('movies: watched once, then nothing', () => {
  const movie = (isWatched: boolean): LibraryItem => ({ ...show(1, 0), mediaType: 'movie', isWatched });
  assert.deepEqual(checkOffDecision(null, { type: 'movie' }, {}), { kind: 'auto' });
  assert.deepEqual(checkOffDecision(movie(false), { type: 'movie' }, {}), { kind: 'auto' });
  assert.deepEqual(checkOffDecision(movie(true), { type: 'movie' }, {}), { kind: 'none' });
});

test('undo removes a title that wasn\'t tracked', () => {
  assert.deepEqual(undoPlan(null), [{ kind: 'remove' }]);
});

test('undo puts progress back, then the status (setting progress makes it Watching)', () => {
  assert.deepEqual(undoPlan(show(1, 3, { status: 'paused' })), [
    { kind: 'progress', season: 1, episode: 3 },
    { kind: 'status', status: 'paused' },
  ]);
  assert.deepEqual(undoPlan(show(1, 3)), [{ kind: 'progress', season: 1, episode: 3 }]);
});

test('undo for a movie marks it unwatched again', () => {
  assert.deepEqual(undoPlan({ ...show(1, 0), mediaType: 'movie', isWatched: false, status: 'plan_to_watch' }), [
    { kind: 'unwatch' },
    { kind: 'status', status: 'plan_to_watch' },
  ]);
});

// Review I7: an entry that hasn't loaded (or failed) isn't "untracked"; wait and retry.
import { shouldCheckOff } from '../src/lib/checkOff.ts';

test('check-off waits until the library entry is known', () => {
  assert.equal(shouldCheckOff({ done: false, entryKnown: false, time: 2800, duration: 3000 }), false);
  assert.equal(shouldCheckOff({ done: false, entryKnown: true, time: 2800, duration: 3000 }), true);
});

test('check-off runs once, from 90 %', () => {
  assert.equal(shouldCheckOff({ done: false, entryKnown: true, time: 2600, duration: 3000 }), false);
  assert.equal(shouldCheckOff({ done: true, entryKnown: true, time: 2900, duration: 3000 }), false);
  assert.equal(shouldCheckOff({ done: false, entryKnown: true, time: 10, duration: 0 }), false);
});
