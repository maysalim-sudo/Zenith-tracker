import type { ThemeName } from './themes';

const ALIASES: Record<ThemeName, string> = {
  zenith: 'LauncherZenith',
  ink: 'LauncherInk',
  moss: 'LauncherMoss',
  sakura: 'LauncherSakura',
  lamplight: 'LauncherLamplight',
  slate: 'LauncherSlate',
};

/** The launcher entry (activity-alias, plugins/withThemeIcons.js) for a theme. */
export function aliasFor(theme: ThemeName): string {
  return ALIASES[theme] ?? ALIASES.zenith;
}
