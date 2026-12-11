import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, mergeSettings, patchSettings } from '../src/store/settingsModel.ts';

test('nothing saved, or corrupt, gives the defaults', () => {
  assert.deepEqual(mergeSettings(undefined), DEFAULT_SETTINGS);
  assert.deepEqual(mergeSettings('{bad'), DEFAULT_SETTINGS);
});

test('themes: known ones stay, unknown falls back to zenith', () => {
  assert.equal(mergeSettings({ theme: 'ink' }).theme, 'ink');
  assert.equal(mergeSettings({ theme: 'velvet' }).theme, 'zenith');
});

test('wrong value types are ignored', () => {
  const s = mergeSettings({ glass: 'chrome', posterColour: 1, librarySort: 'size', reduceMotion: true });
  assert.deepEqual(s, DEFAULT_SETTINGS);
});

test('patching keeps the rest', () => {
  const s = patchSettings(DEFAULT_SETTINGS, { theme: 'moss' });
  assert.equal(s.theme, 'moss');
  assert.equal(s.glass, DEFAULT_SETTINGS.glass);
});
