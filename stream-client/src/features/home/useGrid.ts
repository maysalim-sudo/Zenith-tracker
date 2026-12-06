import { useWindowDimensions } from 'react-native';
import { useTheme } from '@/ui/theme';

/** Grid columns with cards at least 140 wide, and the card width that fills the row. */
export function useGrid() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const gutter = width >= 768 ? t.space.xxxl : t.space.lg;
  const gap = t.space.md;
  const columns = Math.max(2, Math.floor((width - gutter * 2 + gap) / (t.size.gridMin + gap)));
  const card = Math.floor((width - gutter * 2 - gap * (columns - 1)) / columns);
  return { columns, card, gap, gutter };
}
