import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, HOME_ROWS, mergeSettings, patchSettings } from '../src/store/settingsModel.ts';

test('nothing saved gives the defaults', () => {
  assert.deepEqual(mergeSettings(undefined), DEFAULT_SETTINGS);
  assert.deepEqual(mergeSettings(null), DEFAULT_SETTINGS);
});

test('corrupt JSON gives the defaults', () => {
  assert.deepEqual(mergeSettings('{bad'), DEFAULT_SETTINGS);
});

test('an unknown theme falls back to zenith', () => {
  assert.equal(mergeSettings({ theme: 'pink' }).theme, 'zenith');
  assert.equal(mergeSettings({ theme: 'velvet' }).theme, 'velvet');
});

test('a partial player keeps the other player defaults', () => {
  const s = mergeSettings(JSON.stringify({ player: { gestures: false } }));
  assert.equal(s.player.gestures, false);
  assert.equal(s.player.autoplayNext, DEFAULT_SETTINGS.player.autoplayNext);
  assert.equal(s.player.resume, DEFAULT_SETTINGS.player.resume);
});

test('home rows drop unknown ids and append missing known ones', () => {
  const s = mergeSettings({ home: { rows: ['anime', 'nope', 'continue'] } });
  assert.deepEqual(s.home.rows.slice(0, 2), ['anime', 'continue']);
  assert.equal(s.home.rows.length, HOME_ROWS.length);
  assert.ok(!s.home.rows.includes('nope' as never));
});

test('wrong value types are ignored', () => {
  const s = mergeSettings({ posterColour: 'yes', glass: 'chrome', listSort: 3 });
  assert.equal(s.posterColour, DEFAULT_SETTINGS.posterColour);
  assert.equal(s.glass, DEFAULT_SETTINGS.glass);
  assert.equal(s.listSort, DEFAULT_SETTINGS.listSort);
});

test('patching is deep and keeps the rest', () => {
  const s = patchSettings(DEFAULT_SETTINGS, { player: { resume: 'ask' } });
  assert.equal(s.player.resume, 'ask');
  assert.equal(s.player.gestures, true);
  assert.equal(s.theme, 'zenith');
});
