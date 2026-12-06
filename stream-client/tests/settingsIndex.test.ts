import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETTINGS_INDEX, filterSettings } from '../src/lib/settingsIndex.ts';

test('an empty search shows everything', () => {
  assert.equal(filterSettings('').length, SETTINGS_INDEX.length);
  assert.equal(filterSettings('   ').length, SETTINGS_INDEX.length);
});

test('a partial word finds subtitles', () => {
  assert.ok(filterSettings('subtit').some((e) => e.id === 'subtitleLanguage'));
});

test('colour and color both find poster colour', () => {
  assert.ok(filterSettings('colour').some((e) => e.id === 'posterColour'));
  assert.ok(filterSettings('Color').some((e) => e.id === 'posterColour'));
});

test('accents and case do not matter', () => {
  assert.ok(filterSettings('THÈME').some((e) => e.id === 'theme'));
});

test('nothing matches gives nothing', () => {
  assert.deepEqual(filterSettings('zzz'), []);
});

test('results keep group order', () => {
  const order = ['Look', 'Home', 'Player', 'My List', 'Account'];
  const groups = filterSettings('').map((e) => order.indexOf(e.group));
  assert.deepEqual(groups, [...groups].sort((a, b) => a - b));
});
