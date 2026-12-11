import type { Track } from './types';

// English names for the languages Settings offers, so a track labelled
// "English" without a code still matches.
const NAMES: Record<string, string[]> = {
  en: ['english', 'eng'],
  fr: ['french', 'français', 'fre', 'fra'],
  es: ['spanish', 'español', 'spa'],
  de: ['german', 'deutsch', 'ger', 'deu'],
  it: ['italian', 'italiano', 'ita'],
  pt: ['portuguese', 'português', 'por'],
  nl: ['dutch', 'nederlands', 'dut', 'nld'],
  ar: ['arabic', 'العربية', 'ara'],
  tr: ['turkish', 'türkçe', 'tur'],
  ja: ['japanese', '日本語', 'jpn'],
};

function matches(track: { label: string; language?: string }, lang: string): boolean {
  const want = lang.toLowerCase();
  const names = NAMES[want] ?? [];
  const code = track.language?.toLowerCase();
  if (code) return code === want || code.startsWith(`${want}-`) || code.startsWith(`${want}_`) || names.includes(code);
  const label = track.label.toLowerCase();
  return names.some((n) => label.includes(n));
}

/** The subtitle track to turn on for the preferred language, or -1 for off. */
export function pickSubtitle(tracks: Pick<Track, 'label' | 'language'>[], language: string | null): number {
  if (!language) return -1;
  return tracks.findIndex((t) => matches(t, language));
}
