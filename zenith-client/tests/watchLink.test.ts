import { test } from 'node:test';
import assert from 'node:assert/strict';
import { positionLabel, positionShare, watchUrl } from '../src/lib/watchLink.ts';

test('an episode link opens Zenith Streaming on that episode', () => {
  assert.equal(watchUrl('tv', 1396, 2, 5), 'zenithstreaming://play/tv/1396?season=2&episode=5');
});

test('a movie link has no season or episode', () => {
  assert.equal(watchUrl('movie', 550), 'zenithstreaming://play/movie/550');
});

test('where you stopped, in minutes, then hours', () => {
  assert.equal(positionLabel(59), '0 min in');
  assert.equal(positionLabel(32 * 60 + 40), '32 min in');
  assert.equal(positionLabel(65 * 60), '1 h 05 min in');
});

test('the bar never goes past either end', () => {
  assert.equal(positionShare(1500, 3000), 0.5);
  assert.equal(positionShare(4000, 3000), 1);
  assert.equal(positionShare(10, 0), 0);
});
