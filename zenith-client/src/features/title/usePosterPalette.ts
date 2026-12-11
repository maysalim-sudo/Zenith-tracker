import { useEffect, useState } from 'react';
import { getColors } from 'react-native-image-colors';
import { pagePalette, type PagePalette } from '@/lib/posterPalette';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/ui/theme';

const known = new Map<string, string | null>();

/**
 * The page colours for a title, from its poster (when Poster colour is on).
 * `fresh` is false when the colour was already known, so the page can snap
 * instead of fading.
 */
export function usePosterPalette(url: string | null): PagePalette & { fresh: boolean } {
  const { c } = useTheme();
  const { posterColour } = useSettings();
  const base = { page: c.page, surface2: c.surface2, accent: c.accent, text: c.text };
  const [dominant, setDominant] = useState<{ url: string | null; color: string | null; fresh: boolean }>(() => ({
    url,
    color: url ? (known.get(url) ?? null) : null,
    fresh: false,
  }));
  useEffect(() => {
    if (!url || !posterColour) return;
    if (known.has(url)) {
      setDominant({ url, color: known.get(url) ?? null, fresh: false });
      return;
    }
    let live = true;
    getColors(url, { cache: true, key: url, quality: 'lowest', fallback: c.page })
      .then((r) => {
        const color = r.platform === 'android' || r.platform === 'web' ? (r.vibrant !== c.page ? r.vibrant : r.dominant) : r.primary;
        known.set(url, color ?? null);
        if (live) setDominant({ url, color: color ?? null, fresh: true });
      })
      .catch(() => known.set(url, null));
    return () => {
      live = false;
    };
  }, [url, posterColour, c.page]);
  const color = posterColour && dominant.url === url ? dominant.color : null;
  return { ...pagePalette(color, base), fresh: dominant.fresh };
}
