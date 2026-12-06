import { showSnack } from './snack';

// The old toast calls, now shown as the family snackbar (no toasts).
export const toast = {
  show: (message: string, action?: { label: string; onPress: () => void }) =>
    showSnack({ message, undo: action?.onPress }),
  success: (message: string, action?: { label: string; onPress: () => void }) =>
    showSnack({ message, undo: action?.onPress }),
  error: (message: string) => showSnack({ message, tone: 'error', ms: 5000 }),
};
