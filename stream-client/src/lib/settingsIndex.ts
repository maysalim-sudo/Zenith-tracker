// Every row on the settings page, so search can find it by its name or by
// words people use for it. Pure, so tests run it.

export type SettingGroup = 'Look' | 'Home' | 'Search' | 'Player' | 'My List' | 'Account';
export type SettingId =
  | 'theme'
  | 'glass'
  | 'posterColour'
  | 'reduceMotion'
  | 'homeRows'
  | 'hero'
  | 'adultTitles'
  | 'autoplayNext'
  | 'subtitleLanguage'
  | 'resume'
  | 'quality'
  | 'gestures'
  | 'listSort'
  | 'account'
  | 'tracker'
  | 'signOut';

export interface SettingEntry {
  id: SettingId;
  group: SettingGroup;
  title: string;
  keywords: string[];
}

export const GROUPS: SettingGroup[] = ['Look', 'Home', 'Search', 'Player', 'My List', 'Account'];

export const SETTINGS_INDEX: SettingEntry[] = [
  { id: 'theme', group: 'Look', title: 'Theme', keywords: ['colour', 'color', 'icon', 'zenith', 'velvet', 'noir', 'dark', 'appearance', 'look'] },
  { id: 'glass', group: 'Look', title: 'Glass style', keywords: ['blur', 'frost', 'solid', 'transparency', 'bar'] },
  { id: 'posterColour', group: 'Look', title: 'Poster colour', keywords: ['colour', 'color', 'tint', 'title page', 'background'] },
  { id: 'reduceMotion', group: 'Look', title: 'Reduce motion', keywords: ['animation', 'motion', 'accessibility', 'movement'] },
  { id: 'homeRows', group: 'Home', title: 'Home rows', keywords: ['order', 'rows', 'hide', 'show', 'trending', 'anime', 'continue', 'arrange'] },
  { id: 'hero', group: 'Home', title: 'Big poster at the top', keywords: ['hero', 'banner', 'header', 'pick'] },
  { id: 'adultTitles', group: 'Search', title: 'Adult titles', keywords: ['18+', 'nsfw', 'hentai', 'ecchi', 'mature', 'explicit', 'browse', 'search'] },
  { id: 'autoplayNext', group: 'Player', title: 'Play next episode', keywords: ['autoplay', 'next', 'countdown', 'binge'] },
  { id: 'subtitleLanguage', group: 'Player', title: 'Subtitle language', keywords: ['subtitles', 'captions', 'language', 'cc'] },
  { id: 'resume', group: 'Player', title: 'Resume', keywords: ['continue', 'where you stopped', 'start over', 'position'] },
  { id: 'quality', group: 'Player', title: 'Video quality', keywords: ['1080p', '720p', '480p', 'hd', 'resolution', 'data', 'quality'] },
  { id: 'gestures', group: 'Player', title: 'Gestures', keywords: ['double tap', 'swipe', 'brightness', 'volume', 'skip'] },
  { id: 'listSort', group: 'My List', title: 'Sort My List', keywords: ['order', 'sort', 'alphabetical', 'recent'] },
  { id: 'account', group: 'Account', title: 'Your account', keywords: ['profile', 'email', 'name', 'user'] },
  { id: 'tracker', group: 'Account', title: 'Open Zenith Tracker', keywords: ['tracker', 'sync', 'app'] },
  { id: 'signOut', group: 'Account', title: 'Sign out', keywords: ['log out', 'logout', 'leave'] },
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
