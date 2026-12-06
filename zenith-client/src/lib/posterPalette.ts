import { contrast } from '../ui/theme/contrast.ts';

// A title page's colours from its poster's main colour. DESIGN.md asks for
// HCT tones (page 10, raised 20, accent 80); HSL lightness is the close,
// dependency-free stand-in here. Text and accent are walked lighter until
// they reach 4.5:1 on the page. Pure, so tests run it.

export interface PagePalette {
  page: string;
  raised: string;
  accent: string;
  text: string;
  tinted: boolean;
}

interface Base {
  page: string;
  surface2: string;
  accent: string;
  text: string;
}

function toHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h /= 6;
  return [h, s, l];
}

function toHex(h: number, s: number, l: number): string {
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

/** Raise lightness in steps of 2 % until `fg` reaches 4.5:1 on `bg`. */
function readable(h: number, s: number, l: number, bg: string): string {
  let light = l;
  let hex = toHex(h, s, light);
  while (contrast(hex, bg) < 4.5 && light < 1) {
    light = Math.min(1, light + 0.02);
    hex = toHex(h, s, light);
  }
  return hex;
}

export function pagePalette(dominant: string | null | undefined, base: Base): PagePalette {
  const plain = { page: base.page, raised: base.surface2, accent: base.accent, text: base.text, tinted: false };
  if (!dominant || !/^#[0-9a-f]{6}/i.test(dominant)) return plain;
  const [h, s] = toHsl(dominant);
  if (s < 0.08) return plain;
  const sat = Math.min(s, 0.45);
  const page = toHex(h, sat, 0.1);
  const raised = toHex(h, sat, 0.17);
  const accent = readable(h, Math.max(0.55, s), 0.7, raised);
  const text = readable(h, 0.12, 0.94, raised);
  return { page, raised, accent, text, tinted: true };
}
