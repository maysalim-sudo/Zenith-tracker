import { cubicBezier, Easing } from 'react-native-reanimated';

// Tracker's easing curves and touch slop, kept from its first design.
export const ease = {
  out: Easing.bezier(0.23, 1, 0.32, 1),
  inOut: Easing.bezier(0.77, 0, 0.175, 1),
  sheet: Easing.bezier(0.32, 0.72, 0, 1),
};
// Same curves for Reanimated CSS transitions.
export const cssEase = {
  out: cubicBezier(0.23, 1, 0.32, 1),
  inOut: cubicBezier(0.77, 0, 0.175, 1),
};

export const hitSlop = { top: 10, bottom: 10, left: 10, right: 10 };
