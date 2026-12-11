// Every row on the settings page, so search can find it by its name or by
// words people use for it. Pure, so tests run it.

export type SettingGroup = 'Look' | 'Up Next' | 'Library' | 'Account' | 'Privacy';
export type SettingId =
  | 'theme'
  | 'glass'
  | 'posterColour'
  | 'reduceMotion'
  | 'upNextKind'
  | 'upNextSort'
  | 'specials'
  | 'librarySort'
  | 'account'
  | 'trakt'
  | 'streaming'
  | 'signOut'
  | 'adPrivacy'
  | 'privacyPolicy';

export interface SettingEntry {
  id: SettingId;
  group: SettingGroup;
  title: string;
  keywords: string[];
}

export const GROUPS: SettingGroup[] = ['Look', 'Up Next', 'Library', 'Account', 'Privacy'];

export const SETTINGS_INDEX: SettingEntry[] = [
  { id: 'theme', group: 'Look', title: 'Theme', keywords: ['colour', 'color', 'icon', 'zenith', 'ink', 'moss', 'sakura', 'lamplight', 'slate', 'appearance', 'look'] },
  { id: 'glass', group: 'Look', title: 'Glass style', keywords: ['blur', 'frost', 'solid', 'transparency', 'bar'] },
  { id: 'posterColour', group: 'Look', title: 'Poster colour', keywords: ['colour', 'color', 'tint', 'title page', 'background'] },
  { id: 'reduceMotion', group: 'Look', title: 'Reduce motion', keywords: ['animation', 'motion', 'accessibility', 'movement'] },
  { id: 'upNextKind', group: 'Up Next', title: 'Show first', keywords: ['shows', 'movies', 'tab', 'default'] },
  { id: 'upNextSort', group: 'Up Next', title: 'Sort Up Next', keywords: ['order', 'sort', 'recent', 'alphabetical', 'episodes left'] },
  { id: 'specials', group: 'Up Next', title: 'Include specials', keywords: ['season 0', 'extras', 'specials', 'progress'] },
  { id: 'librarySort', group: 'Library', title: 'Sort Library', keywords: ['order', 'sort', 'alphabetical', 'recent'] },
  { id: 'account', group: 'Account', title: 'Your account', keywords: ['profile', 'email', 'name', 'user', 'sign in', 'create account'] },
  { id: 'trakt', group: 'Account', title: 'Trakt', keywords: ['trakt', 'sync', 'history', 'import'] },
  { id: 'streaming', group: 'Account', title: 'Open Zenith Streaming', keywords: ['streaming', 'watch', 'app'] },
  { id: 'signOut', group: 'Account', title: 'Sign out', keywords: ['log out', 'logout', 'leave'] },
  { id: 'adPrivacy', group: 'Privacy', title: 'Ad privacy choices', keywords: ['ads', 'consent', 'tracking', 'privacy'] },
  { id: 'privacyPolicy', group: 'Privacy', title: 'Privacy policy', keywords: ['privacy', 'policy', 'data'] },
];

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/** Rows whose title or keywords contain every word typed (any case, any accents), in page order. */
export function filterSettings(query: string): SettingEntry[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...SETTINGS_INDEX];
  return SETTINGS_INDEX.filter((e) => {
    const hay = fold([e.title, e.group, ...e.keywords].join(' '));
    return words.every((w) => hay.includes(w));
  });
}
