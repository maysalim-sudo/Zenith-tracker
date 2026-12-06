/** Seconds left before the next episode starts (8 by default), 0 at the end, then null. */
export function nextCountdown(endedAt: number, now: number, ms = 8000): number | null {
  const left = endedAt + ms - now;
  return left < 0 ? null : Math.ceil(left / 1000);
}
