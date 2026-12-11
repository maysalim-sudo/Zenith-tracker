import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aliasFor } from '../src/ui/theme/iconAlias.ts';

test('each of the six themes has its launcher entry', () => {
  assert.deepEqual(
    (['zenith', 'ink', 'moss', 'sakura', 'lamplight', 'slate'] as const).map(aliasFor),
    ['LauncherZenith', 'LauncherInk', 'LauncherMoss', 'LauncherSakura', 'LauncherLamplight', 'LauncherSlate']
  );
});

test('anything else falls back to Zenith', () => {
  assert.equal(aliasFor('velvet' as never), 'LauncherZenith');
});
