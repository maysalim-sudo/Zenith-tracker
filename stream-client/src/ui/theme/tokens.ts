// The family's sizes, corners, type and motion (DESIGN.md). Screens take
// every number from here; nothing in between.

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 48 } as const;

export const radius = {
  mark: 4,
  art: 8,
  control: 10,
  card: 12,
  menuRow: 14,
  tile: 16,
  group: 18,
  panel: 20,
  bar: 22,
  popup: 24,
  menu: 26,
  sheet: 28,
  pill: 999,
} as const;

type W = '400' | '500' | '600' | '700';
const t = (fontSize: number, lineHeight: number, fontWeight: W, letterSpacing: number) => ({ fontSize, lineHeight, fontWeight, letterSpacing });

export const type = {
  display: t(38, 44, '700', -0.6),
  largeTitle: t(34, 41, '700', -0.4),
  pageTitle: t(28, 34, '700', -0.3),
  sectionTitle: t(22, 28, '700', -0.25),
  cardTitle: t(20, 25, '700', -0.2),
  rowTitle: t(17, 22, '600', -0.2),
  label: t(15, 20, '600', -0.1),
  body: t(16, 22, '400', -0.1),
  bodySmall: t(14, 19, '400', 0),
  meta: t(13, 18, '500', 0),
  caption: t(12, 16, '400', 0),
  badge: t(11, 13, '600', 0.1),
} as const;

export type TypeToken = keyof typeof type;

export const motion = {
  fast: 150,
  standard: 220,
  emphasised: 320,
  /** cubic-bezier(0.25, 0.1, 0.25, 1) */
  easing: [0.25, 0.1, 0.25, 1] as const,
  // Springs as Reanimated configs. DESIGN.md gives damping ratios; damping =
  // ratio × 2 × √stiffness (mass 1).
  springPress: { damping: 48, stiffness: 900, mass: 1 },
  springMove: { damping: 44.7, stiffness: 500, mass: 1, overshootClamping: true },
  springBounce: { damping: 24.6, stiffness: 420, mass: 1 },
  pillTravel: { damping: 31.4, stiffness: 280, mass: 1 },
  pillLift: { damping: 20, stiffness: 250, mass: 1 },
  sheet: { damping: 27.9, stiffness: 195, mass: 1, overshootClamping: true },
  popup: { damping: 23.8, stiffness: 520, mass: 1 },
} as const;

export const size = {
  touch: 48,
  control: 40,
  primaryButton: 56,
  button: 48,
  chip: 34,
  field: 46,
  search: 40,
  row: 72,
  icon: { sm: 16, md: 20, lg: 24, xl: 32 },
  shelfCard: 150,
  gridMin: 140,
  barMaxWidth: 440,
  hairline: 0.5,
} as const;

export const DISABLED = 0.38;
