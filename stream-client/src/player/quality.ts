// Video quality: which of a server's qualities to ask for, given the one you prefer.
// Pure, so tests run it.

export type QualityPref = 'auto' | '1080p' | '720p' | '480p';
export const QUALITY_PREFS: QualityPref[] = ['auto', '1080p', '720p', '480p'];

const lines = (label: string) => Number.parseInt(label, 10) || 0;

/**
 * The quality to switch to when a video's qualities arrive: the best one no higher than
 * the preferred, else the lowest there is. Null when there's nothing to change (Auto, or
 * a server without a choice).
 */
export function pickQuality(available: string[], preferred: QualityPref): string | null {
  if (preferred === 'auto' || available.length < 2) return null;
  const max = lines(preferred);
  const sorted = [...available].sort((a, b) => lines(b) - lines(a));
  return sorted.find((q) => lines(q) <= max) ?? sorted[sorted.length - 1];
}
