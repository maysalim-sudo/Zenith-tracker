import { useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useSettings } from '@/store/settings';

// The system's "remove animations" switch, followed live.
let systemReduce = false;
const listeners = new Set<() => void>();
AccessibilityInfo.isReduceMotionEnabled()
  .then((v) => {
    systemReduce = v;
    listeners.forEach((l) => l());
  })
  .catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
  systemReduce = v;
  listeners.forEach((l) => l());
});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** The app setting wins; "system" follows the phone. */
export function useReducedMotion(): boolean {
  const setting = useSettings().reduceMotion;
  const system = useSyncExternalStore(subscribe, () => systemReduce, () => systemReduce);
  return setting === 'on' || (setting === 'system' && system);
}

export function useOnReduceMotionChange(fn: (v: boolean) => void) {
  const v = useReducedMotion();
  useEffect(() => fn(v), [v, fn]);
}
