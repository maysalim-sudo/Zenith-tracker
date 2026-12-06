import { GripVertical } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { HOME_ROW_LABELS } from '@/lib/labels';
import { setSettings, useSettings, type HomeRowId } from '@/store/settings';
import { Sheet, Switch, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

const ROW_H = 56;

/** Show, hide and reorder Home's rows: drag a row by its handle. */
export function HomeRowsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const { home } = useSettings();
  const [order, setOrder] = useState(home.rows);
  useEffect(() => setOrder(home.rows), [home.rows]);
  const move = (from: number, to: number) => {
    if (from === to) return;
    const next = [...order];
    const [id] = next.splice(from, 1);
    next.splice(to, 0, id);
    setOrder(next);
    setSettings({ home: { rows: next } });
  };
  const toggle = (id: HomeRowId, show: boolean) =>
    setSettings({ home: { hidden: show ? home.hidden.filter((h) => h !== id) : [...home.hidden, id] } });
  return (
    <Sheet visible={visible} onClose={onClose} title="Home rows">
      <ScrollView contentContainerStyle={{ paddingHorizontal: t.space.lg, paddingBottom: t.space.lg }}>
        <Txt variant="bodySmall" tone="secondary" style={{ marginBottom: t.space.md }}>
          Drag to change the order. Rows with nothing in them stay hidden.
        </Txt>
        <View style={{ height: order.length * ROW_H, backgroundColor: t.c.surface2, borderRadius: t.radius.group }}>
          {order.map((id, i) => (
            <DragRow key={id} id={id} index={i} count={order.length} shown={!home.hidden.includes(id)} onToggle={toggle} onMove={move} />
          ))}
        </View>
      </ScrollView>
    </Sheet>
  );
}

function DragRow({
  id,
  index,
  count,
  shown,
  onToggle,
  onMove,
}: {
  id: HomeRowId;
  index: number;
  count: number;
  shown: boolean;
  onToggle: (id: HomeRowId, show: boolean) => void;
  onMove: (from: number, to: number) => void;
}) {
  const t = useTheme();
  const y = useSharedValue(index * ROW_H);
  const lifted = useSharedValue(0);
  useEffect(() => {
    y.value = t.reduceMotion ? index * ROW_H : withSpring(index * ROW_H, t.motion.springMove);
  }, [index, t.reduceMotion, y, t.motion.springMove]);
  const pan = usePanGesture({
    runOnJS: true,
    onActivate: () => {
      lifted.value = 1;
    },
    onUpdate: (e) => {
      y.value = Math.min(Math.max(index * ROW_H + e.translationY, 0), (count - 1) * ROW_H);
    },
    onDeactivate: (e) => {
      lifted.value = 0;
      const to = Math.round(Math.min(Math.max(index * ROW_H + e.translationY, 0), (count - 1) * ROW_H) / ROW_H);
      if (to === index) y.value = withSpring(index * ROW_H, t.motion.springMove);
      onMove(index, to);
    },
  });
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: 1 + lifted.value * 0.02 }],
    zIndex: lifted.value ? 10 : 0,
    backgroundColor: lifted.value ? t.c.surface3 : 'transparent',
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, right: 0, height: ROW_H, borderRadius: t.radius.menuRow, flexDirection: 'row', alignItems: 'center', paddingRight: t.space.lg }, style]}>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`Move ${HOME_ROW_LABELS[id]}`}
          accessibilityActions={[{ name: 'increment', label: 'Move down' }, { name: 'decrement', label: 'Move up' }]}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment' && index < count - 1) onMove(index, index + 1);
            if (e.nativeEvent.actionName === 'decrement' && index > 0) onMove(index, index - 1);
          }}
          style={{ width: t.size.touch + t.space.sm, height: ROW_H, alignItems: 'center', justifyContent: 'center' }}
        >
          <GripVertical size={t.size.icon.md} color={t.c.textTertiary} />
        </View>
      </GestureDetector>
      <Txt variant="label" style={{ flex: 1 }} tone={shown ? 'primary' : 'secondary'}>
        {HOME_ROW_LABELS[id]}
      </Txt>
      <Switch value={shown} onValueChange={(v) => onToggle(id, v)} label={`Show ${HOME_ROW_LABELS[id]}`} />
    </Animated.View>
  );
}
