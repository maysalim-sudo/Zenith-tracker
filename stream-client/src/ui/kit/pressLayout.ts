// Placement belongs to a button's touch area (so `flex: 1` or `position:
// absolute` moves the whole button); its look stays on the drawn part.
// Pure, so tests run it.
const OUTER = new Set(['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf', 'position', 'top', 'left', 'right', 'bottom', 'zIndex', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'marginHorizontal', 'marginVertical']);

export function splitPlacement<S extends object>(flat: S | null | undefined): [Partial<S>, Partial<S> & { flexGrow?: number }] {
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat ?? {})) (OUTER.has(k) ? outer : inner)[k] = v;
  // A stretched touch area stretches what it draws too.
  if (outer.flex !== undefined || outer.flexGrow !== undefined) inner.flexGrow = 1;
  return [outer as Partial<S>, inner as Partial<S>];
}
