import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast, luminance } from '../src/ui/theme/contrast.ts';
import { THEMES, DEFAULT_THEME } from '../src/ui/theme/themes.ts';

test('contrast of white on black is 21', () => {
  assert.ok(Math.abs(contrast('#FFFFFF', '#000000') - 21) < 0.01);
});

test('the spec pins each accent and page', () => {
  assert.equal(THEMES.zenith.accent, '#4FD1C5');
  assert.equal(THEMES.zenith.page, '#07090A');
  assert.equal(THEMES.velvet.accent, '#FF5C6C');
  assert.equal(THEMES.velvet.page, '#0B0708');
  assert.equal(THEMES.noir.accent, '#F2F2F2');
  assert.equal(THEMES.noir.page, '#000000');
  assert.equal(DEFAULT_THEME, 'zenith');
});

for (const [name, p] of Object.entries(THEMES)) {
  test(`${name}: accent, text and on-accent pass 4.5:1`, () => {
    assert.ok(contrast(p.accent, p.page) >= 4.5, 'accent on page');
    assert.ok(contrast(p.text, p.page) >= 4.5, 'text on page');
    assert.ok(contrast(p.textSecondary, p.surface2) >= 4.5, 'secondary on surface-2');
    assert.ok(contrast(p.onAccent, p.accent) >= 4.5, 'on-accent on accent');
  });
  test(`${name}: surfaces brighten step by step`, () => {
    const l = [p.page, p.surface1, p.surface2, p.surface3, p.surface4].map(luminance);
    for (let i = 1; i < l.length; i++) assert.ok(l[i] > l[i - 1], `step ${i}`);
  });
}
