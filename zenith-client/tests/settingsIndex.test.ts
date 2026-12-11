import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETTINGS_INDEX, filterSettings } from '../src/lib/settingsIndex.ts';

test('an empty search shows everything', () => {
  assert.equal(filterSettings('').length, SETTINGS_INDEX.length);
});

test('trakt finds the Trakt row', () => {
  assert.ok(filterSettings('trakt').some((e) => e.id === 'trakt'));
});

test('colour and color both find poster colour', () => {
  assert.ok(filterSettings('colour').some((e) => e.id === 'posterColour'));
  assert.ok(filterSettings('color').some((e) => e.id === 'posterColour'));
});

test('accents and case do not matter', () => {
  assert.ok(filterSettings('THÈME').some((e) => e.id === 'theme'));
});

test('specials are findable by "season 0"', () => {
  assert.ok(filterSettings('season 0').some((e) => e.id === 'specials'));
});

test('nothing matches gives nothing', () => {
  assert.deepEqual(filterSettings('zzz'), []);
});
