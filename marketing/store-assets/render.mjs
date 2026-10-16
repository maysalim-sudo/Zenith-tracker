// Renders every Play Store asset into ./out. Usage: npm run render [-- --only=Phone1,FeatureGraphic]
import { execSync } from 'node:child_process';

const stills = [
  ['FeatureGraphic', 'feature-graphic.png'],
  ...[1, 2, 3, 4, 5, 6].map((n) => [`Phone${n}`, `phone/phone-${n}.png`]),
  ...[1, 2, 3, 4].map((n) => [`Tablet${n}`, `tablet/tablet-${n}.png`]),
];
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });

for (const [id, file] of stills) {
  if (only && !only.includes(id)) continue;
  run(`npx remotion still src/index.ts ${id} out/${file} --timeout=120000`);
}
if (!only || only.includes('PromoVideo')) {
  run('npx remotion render src/index.ts PromoVideo out/promo-video.mp4 --codec=h264 --crf=16 --timeout=120000');
}
