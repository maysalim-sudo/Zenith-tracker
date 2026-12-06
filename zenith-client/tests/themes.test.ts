import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast, luminance } from '../src/ui/theme/contrast.ts';
import { DEFAULT_THEME, THEME_NAMES, THEMES } from '../src/ui/theme/themes.ts';

const PINNED = {
  zenith: ['#4FD1C5', '#07090A'],
  ink: ['#8FA8FF', '#070912'],
  moss: ['#7ED492', '#070A08'],
  sakura: ['#FF8FB8', '#0C0709'],
  lamplight: ['#F6C46B', '#0B0906'],
  slate: ['#A9C2D9', '#080A0C'],
} as const;

test('six themes, Zenith first and default', () => {
  assert.deepEqual(THEME_NAMES, ['zenith', 'ink', 'moss', 'sakura', 'lamplight', 'slate']);
  assert.equal(DEFAULT_THEME, 'zenith');
});

for (const [name, [accent, page]] of Object.entries(PINNED)) {
  const p = THEMES[name as keyof typeof THEMES];
  test(`${name}: the spec's accent and page`, () => {
    assert.equal(p.accent, accent);
    assert.equal(p.page, page);
  });
  test(`${name}: readable`, () => {
    assert.ok(contrast(p.accent, p.page) >= 4.5, 'accent on page');
    assert.ok(contrast(p.text, p.page) >= 4.5, 'text on page');
    assert.ok(contrast(p.textSecondary, p.surface2) >= 4.5, 'secondary on surface-2');
    assert.ok(contrast(p.onAccent, p.accent) >= 4.5, 'on-accent on accent');
  });
  test(`${name}: surfaces brighten`, () => {
    const l = [p.page, p.surface1, p.surface2, p.surface3, p.surface4].map(luminance);
    for (let i = 1; i < l.length; i++) assert.ok(l[i] > l[i - 1], `step ${i}`);
  });
}
