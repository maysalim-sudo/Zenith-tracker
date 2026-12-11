import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickQuality } from '../src/player/quality.ts';
import { checkCommand, checkState } from '../src/player/protocol.ts';

test('the preferred quality, or the best one below it', () => {
  assert.equal(pickQuality(['1080p', '720p', '360p'], '720p'), '720p');
  assert.equal(pickQuality(['1080p', '720p', '360p'], '480p'), '360p');
  assert.equal(pickQuality(['360p', '1080p'], '1080p'), '1080p');
});

test('nothing lower than asked: the lowest there is', () => {
  assert.equal(pickQuality(['1080p', '720p'], '480p'), '720p');
});

test('Auto, or one quality only, changes nothing', () => {
  assert.equal(pickQuality(['1080p', '720p'], 'auto'), null);
  assert.equal(pickQuality(['480p'], '720p'), null);
  assert.equal(pickQuality([], '720p'), null);
});

test('quality commands are checked', () => {
  assert.deepEqual(checkCommand({ action: 'setQuality', quality: '720p' }), { action: 'setQuality', quality: '720p' });
  assert.deepEqual(checkCommand({ action: 'setQuality', quality: 'auto' }), { action: 'setQuality', quality: 'auto' });
  assert.equal(checkCommand({ action: 'setQuality', quality: '<b>' }), null);
});

test('a state keeps only real quality labels, and a frame without them still counts', () => {
  const base = { event: 'state', playing: true, buffering: false, time: 1, duration: 100, buffered: 2, rate: 1, volume: 1, muted: false, tracks: [], track: -1 };
  const s = checkState({ ...base, qualities: ['1080p', 'evil', '720p'], quality: '720p' });
  assert.deepEqual(s?.qualities, ['1080p', '720p']);
  assert.equal(s?.quality, '720p');
  const old = checkState(base);
  assert.deepEqual(old?.qualities, []);
  assert.equal(old?.quality, 'auto');
  assert.equal(checkState({ ...base, qualities: ['1080p'], quality: '4k' })?.quality, 'auto');
});
