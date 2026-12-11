import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aliasFor } from '../src/ui/theme/iconAlias.ts';

test('each theme has its launcher entry', () => {
  assert.equal(aliasFor('zenith'), 'LauncherZenith');
  assert.equal(aliasFor('velvet'), 'LauncherVelvet');
  assert.equal(aliasFor('noir'), 'LauncherNoir');
});

test('anything else falls back to Zenith', () => {
  assert.equal(aliasFor('pink' as never), 'LauncherZenith');
});
