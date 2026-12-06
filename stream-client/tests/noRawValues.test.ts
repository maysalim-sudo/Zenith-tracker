import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Screens take every colour, size, weight, corner and duration from the
// theme (src/ui/theme). This lists any that slipped in raw.
const root = join(import.meta.dirname, '..', 'src');
const SCAN = ['app', 'components', 'features', 'player'];
// Parked, generated, or a token file: the gesture layer waits for its own round; chrome.ts is the player's ink.
const SKIP = ['player/GestureLayer.tsx', 'player/bridge.generated.ts', 'player/chrome.ts'];

const RULES: [string, RegExp][] = [
  ['hex colour', /['"]#[0-9a-fA-F]{3,8}['"]/],
  ['raw fontSize', /fontSize:\s*\d/],
  ['raw fontWeight', /fontWeight:\s*['"]?\d/],
  ['raw borderRadius', /borderRadius:\s*\d{2,}/],
  ['raw duration', /duration:\s*\d{2,}/],
  ['old theme import', /from '@\/theme'/],
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(name) ? [p] : [];
  });
}

test('no raw colours, sizes or durations outside the theme', () => {
  const hits: string[] = [];
  for (const dir of SCAN) {
    for (const file of files(join(root, dir))) {
      const rel = relative(root, file);
      if (SKIP.includes(rel)) continue;
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (line.trim().startsWith('//') || line.includes('raw-ok')) return;
          for (const [name, re] of RULES) if (re.test(line)) hits.push(`${rel}:${i + 1} ${name}: ${line.trim().slice(0, 90)}`);
        });
    }
  }
  assert.deepEqual(hits, []);
});
