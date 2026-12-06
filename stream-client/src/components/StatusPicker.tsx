import { Check, Trash2 } from 'lucide-react-native';
import { View } from 'react-native';
import { STATUS_LABEL } from '@/lib/format';
import type { Status } from '@/lib/types';
import { Press, Sheet, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

export const STATUSES: Status[] = ['watching', 'waiting', 'plan_to_watch', 'completed', 'paused', 'dropped'];

/** Pick a title's status (the same six as Zenith Tracker), or take it off the list. */
export function StatusPicker({
  visible,
  title,
  current,
  onPick,
  onRemove,
  onClose,
}: {
  visible: boolean;
  title?: string;
  current: Status;
  onPick: (s: Status) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const t = useTheme();
  const row = { minHeight: t.size.touch + 4, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, paddingHorizontal: t.space.lg, borderRadius: t.radius.menuRow };
  return (
    <Sheet visible={visible} onClose={onClose} title={title ?? 'Status'}>
      <View style={{ paddingHorizontal: t.space.sm }} accessibilityRole="radiogroup">
        {STATUSES.map((s) => (
          <Press key={s} scaleTo={1} onPress={() => onPick(s)} style={row} accessibilityRole="radio" accessibilityState={{ selected: s === current }}>
            <Txt variant="label" tone={s === current ? 'accent' : 'primary'}>
              {STATUS_LABEL[s]}
            </Txt>
            {s === current ? <Check size={t.size.icon.md} color={t.c.accent} /> : null}
          </Press>
        ))}
        <View style={{ height: t.size.hairline, backgroundColor: t.c.outline, marginVertical: t.space.sm, marginHorizontal: t.space.lg }} />
        <Press scaleTo={1} onPress={onRemove} style={row} accessibilityRole="button">
          <Txt variant="label" tone="destructive">
            Remove from My List
          </Txt>
          <Trash2 size={t.size.icon.md} color={t.c.destructive} />
        </Press>
      </View>
    </Sheet>
  );
}
