// Draws Zenith Tracker's six launcher icons (one per theme) from the family
// Z (DESIGN.md: M38,38H74L42,82H82, stroke 8, ring r46) with the Tracker dot. Run: node scripts/gen-icons.mjs (needs rsvg-convert).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'icons');
mkdirSync(out, { recursive: true });

export const ICON_THEMES = {
  zenith: { page: '#07090A', ring: '#173533', z: '#4FD1C5', dot: '#FFFFFF' },
  ink: { page: '#070912', ring: '#252C46', z: '#8FA8FF', dot: '#FFFFFF' },
  moss: { page: '#070A08', ring: '#213626', z: '#7ED492', dot: '#FFFFFF' },
  sakura: { page: '#0C0709', ring: '#412530', z: '#FF8FB8', dot: '#FFFFFF' },
  lamplight: { page: '#0B0906', ring: '#3F321C', z: '#F6C46B', dot: '#FFFFFF' },
  slate: { page: '#080A0C', ring: '#2B3239', z: '#A9C2D9', dot: '#FFFFFF' },
};

const mark = (c) => `
  <circle cx="60" cy="60" r="46" stroke="${c.ring}" stroke-width="4"/>
  <path d="M38 38H74L42 82H82" stroke="${c.z}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="86" cy="38" r="6" fill="${c.dot}"/>`;

for (const [name, c] of Object.entries(ICON_THEMES)) {
  // Full icon (legacy launchers, in-app swatches): rounded square on the page colour.
  const full = `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" rx="28" fill="${c.page}"/>${mark(c)}</svg>`;
  // Adaptive foreground: 108 units with the mark inside the 66-unit safe zone.
  const fg = `<svg viewBox="0 0 108 108" fill="none" xmlns="http://www.w3.org/2000/svg"><g transform="translate(21 21) scale(0.55)">${mark(c)}</g></svg>`;
  for (const [file, svg, px] of [
    [`icon-${name}.png`, full, 512],
    [`adaptive-${name}.png`, fg, 432],
  ]) {
    const svgPath = join(out, file.replace('.png', '.svg'));
    writeFileSync(svgPath, svg);
    execFileSync('rsvg-convert', ['-w', String(px), '-h', String(px), '-o', join(out, file), svgPath]);
  }
}
writeFileSync(join(out, 'colors.json'), JSON.stringify(Object.fromEntries(Object.entries(ICON_THEMES).map(([k, v]) => [k, v.page])), null, 2));
console.log('icons written to', out);
