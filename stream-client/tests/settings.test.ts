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

import { pinFilter, unpinRow, MAX_PINNED } from '../src/store/settingsModel.ts';
const kd = { type: 'tv' as const, country: 'KR', genre: 18, sort: 'popular' as const };

test('pinning a filter adds a row at the top of Home', () => {
  const p = pinFilter(DEFAULT_SETTINGS, kd, 'a1')!;
  const s = patchSettings(DEFAULT_SETTINGS, p);
  assert.equal(s.home.rows[0], 'pin:a1');
  assert.deepEqual(s.home.pinned, [{ id: 'a1', filter: kd }]);
  assert.equal(pinFilter(s, kd, 'a2'), null, 'the same filter twice is refused');
});

test('pinned rows survive a save and reload, and bad ones are dropped', () => {
  const s = patchSettings(DEFAULT_SETTINGS, pinFilter(DEFAULT_SETTINGS, kd, 'a1')!);
  const back = mergeSettings(JSON.stringify({ ...s, home: { ...s.home, pinned: [...s.home.pinned, { id: 'BAD ID', filter: kd }, { id: 'x', filter: { type: 'nope' } }], rows: [...s.home.rows, 'pin:ghost'] } }));
  assert.deepEqual(back.home.pinned, [{ id: 'a1', filter: kd }]);
  assert.equal(back.home.rows[0], 'pin:a1');
  assert.ok(!back.home.rows.includes('pin:ghost' as never));
});

test('a pinned row missing from the saved order is added back', () => {
  const back = mergeSettings({ home: { rows: ['anime'], pinned: [{ id: 'a1', filter: kd }] } });
  assert.ok(back.home.rows.includes('pin:a1'));
});

test('no more than the limit of pinned rows', () => {
  let s = DEFAULT_SETTINGS;
  for (let i = 0; i < MAX_PINNED; i++) s = patchSettings(s, pinFilter(s, { ...kd, genre: null, country: `A${String.fromCharCode(65 + i)}` }, `p${i}`)!);
  assert.equal(pinFilter(s, kd, 'one-more'), null);
});

test('unpinning removes the row everywhere', () => {
  const s = patchSettings(DEFAULT_SETTINGS, pinFilter(DEFAULT_SETTINGS, kd, 'a1')!);
  const hidden = patchSettings(s, { home: { hidden: [...s.home.hidden, 'pin:a1'] } });
  const out = patchSettings(hidden, unpinRow(hidden, 'a1'));
  assert.deepEqual(out.home.pinned, []);
  assert.ok(!out.home.rows.includes('pin:a1'));
  assert.ok(!out.home.hidden.includes('pin:a1'));
});

test('adult titles are off unless saved on', () => {
  assert.equal(DEFAULT_SETTINGS.adultTitles, false);
  assert.equal(mergeSettings({}).adultTitles, false);
  assert.equal(mergeSettings({ adultTitles: 'yes' }).adultTitles, false);
  assert.equal(mergeSettings({ adultTitles: true }).adultTitles, true);
});

test('video quality defaults to Auto and odd saved values fall back', () => {
  assert.equal(DEFAULT_SETTINGS.player.quality, 'auto');
  assert.equal(mergeSettings({ player: { quality: '720p' } }).player.quality, '720p');
  assert.equal(mergeSettings({ player: { quality: '4k' } }).player.quality, 'auto');
});
