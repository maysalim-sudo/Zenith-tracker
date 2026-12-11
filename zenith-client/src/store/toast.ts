import { showSnack } from './snack';

// The toast calls the app has always made, now shown as the family snackbar
// (no toasts): an action such as Undo becomes the bar's Undo.
export interface ToastAction {
  label: string;
  onPress: () => void;
}

export const toast = {
  show: (message: string, action?: ToastAction) => showSnack({ message, undo: action?.onPress }),
  success: (message: string, action?: ToastAction) => showSnack({ message, undo: action?.onPress }),
  error: (message: string) => showSnack({ message, tone: 'error', ms: 5000 }),
};
