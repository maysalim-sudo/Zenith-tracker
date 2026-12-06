import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickSubtitle } from '../src/player/subtitlePick.ts';

const tr = (language?: string, label = language ?? 'Track') => ({ label, language });

test('no preferred language means off', () => {
  assert.equal(pickSubtitle([tr('en')], null), -1);
});

test('a language matches its regional variants', () => {
  assert.equal(pickSubtitle([tr('fr'), tr('en-US')], 'en'), 1);
  assert.equal(pickSubtitle([tr('EN')], 'en'), 0);
});

test('the first match wins', () => {
  assert.equal(pickSubtitle([tr('es'), tr('en'), tr('en-GB')], 'en'), 1);
});

test('no match or no tracks means off', () => {
  assert.equal(pickSubtitle([tr('fr')], 'en'), -1);
  assert.equal(pickSubtitle([], 'en'), -1);
});

test('a track without a language code can match by its label', () => {
  assert.equal(pickSubtitle([tr(undefined, 'French'), tr(undefined, 'English')], 'en'), 1);
});

test('en does not match a language that merely starts with e', () => {
  assert.equal(pickSubtitle([tr('eng'), tr('el')], 'en'), 0);
  assert.equal(pickSubtitle([tr('el')], 'en'), -1);
});
