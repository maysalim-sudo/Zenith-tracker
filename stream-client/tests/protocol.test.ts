import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCommand, checkState } from '../src/player/protocol.ts';

test('only known commands get through', () => {
  assert.equal(checkCommand({ action: 'format-disk' }), null);
  assert.equal(checkCommand(null), null);
  assert.equal(checkCommand('play'), null);
  assert.deepEqual(checkCommand({ action: 'toggle', extra: 1 }), { action: 'toggle' });
});

test('command arguments are bounded', () => {
  assert.equal(checkCommand({ action: 'seek', time: 1e12 }), null);
  assert.deepEqual(checkCommand({ action: 'seek', time: 90 }), { action: 'seek', time: 90 });
  assert.deepEqual(checkCommand({ action: 'setRate', rate: 2 }), { action: 'setRate', rate: 2 });
  assert.equal(checkCommand({ action: 'setRate', rate: 10 }), null);
  assert.equal(checkCommand({ action: 'seekBy', delta: -4000 }), null);
  assert.equal(checkCommand({ action: 'setVolume', volume: 1.5 }), null);
  assert.equal(checkCommand({ action: 'setTrack', index: 1.5 }), null);
  assert.deepEqual(checkCommand({ action: 'setTrack', index: -1 }), { action: 'setTrack', index: -1 });
  assert.equal(checkCommand({ action: 'clean', on: 'yes' }), null);
  assert.equal(checkCommand({ action: 'setMuted', muted: 1 }), null);
});

const state = (extra: Record<string, unknown> = {}) => ({
  event: 'state',
  playing: true,
  buffering: false,
  time: 120,
  duration: 3000,
  buffered: 180,
  rate: 1,
  volume: 1,
  muted: false,
  tracks: [{ label: 'English', language: 'en' }],
  track: -1,
  ...extra,
});

test('a well-formed state passes, cleaned', () => {
  const s = checkState(state({ extra: 'dropped' }));
  assert.ok(s);
  assert.equal(s.time, 120);
  assert.equal('extra' in s, false);
});

test('broken numbers are refused', () => {
  assert.equal(checkState(state({ time: Number.NaN })), null);
  assert.equal(checkState(state({ duration: 1e9 })), null);
  assert.equal(checkState(state({ rate: 0 })), null);
  assert.equal(checkState(state({ playing: 'yes' })), null);
  assert.equal(checkState(state({ event: 'hack' })), null);
});

test('too many tracks are refused, long labels are cut', () => {
  assert.equal(checkState(state({ tracks: Array.from({ length: 500 }, () => ({ label: 'x' })) })), null);
  const s = checkState(state({ tracks: [{ label: 'a'.repeat(10000), language: 'b'.repeat(100) }] }));
  assert.equal(s?.tracks[0].label.length, 80);
  assert.equal(s?.tracks[0].language?.length, 16);
});

test('a track index outside the list reads as off', () => {
  assert.equal(checkState(state({ track: 7 }))?.track, -1);
});

// Review C1: every frame (ads included) can reach the app's message handler.
import { checkAppMessage } from '../src/player/protocol.ts';

const WRAPPER = 'https://localhost';
const good = JSON.stringify({ c: 'state', p: state() });

test('the app only takes messages from the wrapper page', () => {
  assert.equal(checkAppMessage(good, 'https://ads.example.com'), null);
  // The listener reports an origin, sometimes with a path or trailing slash.
  assert.ok(checkAppMessage(good, 'https://localhost/player/'));
  assert.ok(checkAppMessage(good, WRAPPER));
});

test('forged states, unknown kinds and huge messages are dropped', () => {
  assert.equal(checkAppMessage(JSON.stringify({ c: 'state', p: { time: 95, duration: 100, playing: true } }), WRAPPER), null);
  assert.equal(checkAppMessage(JSON.stringify({ c: 'state', p: {} }), WRAPPER), null);
  assert.equal(checkAppMessage(JSON.stringify({ c: 'navigate', p: 'x' }), WRAPPER), null);
  assert.equal(checkAppMessage('not json', WRAPPER), null);
  assert.equal(checkAppMessage(JSON.stringify({ c: 'load', p: 'x'.repeat(40000) }), WRAPPER), null);
});

test('a cleared stream, a problem and a page load pass', () => {
  assert.deepEqual(checkAppMessage(JSON.stringify({ c: 'state', p: null }), WRAPPER), { c: 'state', p: null });
  assert.deepEqual(checkAppMessage(JSON.stringify({ c: 'problem', p: null }), WRAPPER), { c: 'problem' });
  assert.deepEqual(checkAppMessage(JSON.stringify({ c: 'load', p: null }), WRAPPER), { c: 'load' });
});
