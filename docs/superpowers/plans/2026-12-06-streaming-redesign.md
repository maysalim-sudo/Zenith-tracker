# Zenith Streaming Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. (Salim: no subagents. Run it with executing-plans, or hand tasks to a cheaper model one at a time.)

**Goal:** Rebuild Zenith Streaming's look, feel and settings to the Zenith family design, with three themes of its own and a searchable settings page, and keep every feature it has today.

**Architecture:** The theme becomes runtime state. `src/ui/theme/` holds pure theme data and a `ThemeProvider`, and screens read it through `useTheme()` / `makeStyles()` instead of importing static `colors`. A small control kit in `src/ui/kit/` carries every visual rule. Screens only compose kit parts. App settings live in one persisted store, the same pattern as today's `playerSettings.ts`. The theme follows the launcher icon, using activity-aliases added by a config plugin and switched by a tiny local Expo module when the app goes to the background.

**Tech Stack:** Expo SDK 58, expo-router, React Native, Reanimated, Gesture Handler, expo-image, expo-linear-gradient, expo-font + `@expo-google-fonts/inter` (new), `expo-blur` (new), `react-native-image-colors` (new). Tests: `node --test` on pure TypeScript (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-06-streaming-redesign-design.md` and the family rules in `~/Desktop/zenith-music/DESIGN.md` (sections Colors → Motion).

## Global Constraints

- Work in `stream-client/` only. No server changes.
- Fonts: Inter 400/500/600/700, fallback system. Wordmark Doto (capitals) on sign-in only.
- Type scale, spacing (4, 8, 12, 16, 20, 24, 32, 48), corner ladder and motion tokens are copied exactly from DESIGN.md. No other sizes, colours or durations in screens.
- Disabled opacity is 0.38, and there's only one.
- Touch targets: drawn 40, touchable 48. Primary button 56 tall, others 48.
- Every accent passes 4.5:1 on its page.
- Every animation has a reduced-motion path: snap, or a fade of at most 150 ms.
- **Don't touch gesture logic** (`player/GestureLayer.tsx`, `player/gestures.ts`). Restyling around it is fine.
- **No new haptics** and no vibration setting. Leave existing calls as they are.
- No toasts: `ToastHost` is replaced by the undo bar / snackbar.
- Every feature in the spec's "Keeps" survives.
- Builds: `systemd-run --user --scope -p MemoryMax=12G -p MemorySwapMax=0 npx expo run:android` on the `zenith_test` emulator (`adb -e`). Rebuild only when a task needs native changes or at checkpoints.
- Commit after each task on branch `feat/streaming-redesign`, cut from current `feat/streaming`. Don't stage the existing uncommitted `server/` changes. Don't push.

## Review Focus

1. **Theme switched while the player is open.** The player screen re-themes without reloading the video, and the app doesn't close. Covered in Task 6.
2. **Greyscale or missing poster.** The title page falls back to the theme's neutral page, with no grey-on-grey text. Covered in Task 10.
3. **Home with every row hidden, or an empty library.** It shows the written empty state with one action, never a blank page. Covered in Task 8.
4. **Undo after leaving the screen.** Removing from My List and then switching tab within 4 s still deletes only once, and Undo still restores it. Covered in Task 9.
5. **Saved settings from an older version (missing keys) or corrupt JSON.** These fall back to the defaults without crashing. Covered in Task 2.

---

### Task 1: Theme data and contrast

**Files:**
- Create: `src/ui/theme/themes.ts`, `src/ui/theme/contrast.ts`, `src/ui/theme/tokens.ts`
- Test: `tests/themes.test.ts`

**Interfaces:**
- Produces: `type ThemeName = 'zenith' | 'velvet' | 'noir'`, `interface Palette { accent; onAccent; page; surface1; surface2; surface3; surface4; glow; glassBase; text; textSecondary; textTertiary; fillControl; fillSelected; fillPressed; outline; rim; destructive }` (all strings), `THEMES: Record<ThemeName, Palette>`, `DEFAULT_THEME: ThemeName = 'zenith'`. `contrast(a: string, b: string): number` (WCAG ratio). `tokens.ts` exports `space`, `radius`, `type` (DESIGN.md table keys: display, largeTitle, pageTitle, sectionTitle, cardTitle, rowTitle, label, body, bodySmall, meta, caption, badge), `motion` ({ fast: 150, standard: 220, emphasised: 320, easing, springPress, springMove, springBounce }), `DISABLED = 0.38`.

- [ ] **Step 1: Write failing tests.** `contrast('#FFFFFF','#000000')` ≈ 21. For each theme: `contrast(accent, page) >= 4.5`, `contrast(text, page) >= 4.5`, `contrast(onAccent, accent) >= 4.5`. The values pinned from the spec: zenith accent `#4FD1C5`/page `#07090A`, velvet `#FF5C6C`/`#0B0708`, noir `#F2F2F2`/`#000000`. Surfaces strictly brighten: luminance(page) < s1 < s2 < s3 < s4.
- [ ] **Step 2:** `npm test` fails (module missing).
- [ ] **Step 3: Implement.** Zenith uses DESIGN.md's slots as written. Velvet and Noir take page, s1, s2 and glow from the spec table. Derive s3/s4/glassBase by adding the same lightness steps Zenith uses between its s2→s3→s4. Ink and fills come from DESIGN.md's shared ink.
- [ ] **Step 4:** `npm test` and `npm run typecheck` pass.
- [ ] **Step 5:** Commit `streaming: theme data for Zenith, Velvet and Noir`.

### Task 2: One settings store

**Files:**
- Create: `src/store/settings.ts`
- Modify: `src/player/playerSettings.ts` (becomes a re-export of the `player` slice, so existing imports keep working)
- Test: `tests/settings.test.ts`

**Interfaces:**
- Produces: `interface Settings { theme: ThemeName; glass: 'glass'|'frost'|'solid'; posterColour: boolean; reduceMotion: 'system'|'on'|'off'; home: { rows: HomeRowId[]; hidden: HomeRowId[]; hero: 'continue'|'pick'|'hidden' }; player: { gestures: boolean; autoplayNext: boolean; subtitleLanguage: string|null; resume: 'continue'|'ask' }; listSort: 'recent'|'title'|'added' }`. `type HomeRowId = 'continue'|'picks'|'trending'|'airing'|'popularTv'|'popularMovies'|'anime'|'myList'`. `DEFAULT_SETTINGS`. Pure `mergeSettings(saved: unknown): Settings`. Hooks: `useSettings(): Settings`, `setSettings(patch: DeepPartial<Settings>)`, `getSettings()`. Storage key `zenith-streaming:settings`. On first load it migrates the old `zenith-streaming:player-settings` `gestures` value.
- [ ] **Step 1: Failing tests.** `mergeSettings(undefined)` deep-equals the defaults. `mergeSettings('{bad')` gives the defaults. An unknown theme `'pink'` becomes `'zenith'`. Partial `{player:{gestures:false}}` keeps the other player defaults. `home.rows` containing an unknown id drops it and appends any missing known ids at the end.
- [ ] **Steps 2–5:** run, fail → implement with the `useSyncExternalStore` pattern from `playerSettings.ts` → pass + typecheck → commit `streaming: one settings store`.

### Task 3: Theme provider, Inter, styles hook

**Files:**
- Create: `src/ui/theme/ThemeProvider.tsx`, `src/ui/theme/useTheme.ts`, `src/ui/theme/reducedMotion.ts`
- Modify: `src/app/_layout.tsx` (load Inter with `useFonts` while the splash is held, wrap in `ThemeProvider`, Stack `contentStyle` from the theme), `package.json` (+`@expo-google-fonts/inter`, +`expo-blur`)
- Delete at the end of Task 12: `src/theme.ts`

**Interfaces:**
- Consumes: `THEMES`, `useSettings`.
- Produces: `useTheme(): { name: ThemeName; c: Palette; space; radius; type; motion; reduceMotion: boolean; glass: Settings['glass'] }`. `makeStyles<T>(fn: (t: Theme) => T): () => T`, memoised per theme. `font(weight: 400|500|600|700): string` gives the Inter family name.
- [ ] **Step 1:** Install the deps with `npx expo install @expo-google-fonts/inter expo-blur react-native-image-colors`.
- [ ] **Step 2:** Implement. `reduceMotion` is true when the setting is `'on'`, or `'system'` with `AccessibilityInfo.isReduceMotionEnabled()`.
- [ ] **Step 3:** Typecheck passes. Screens still use the old `theme.ts` for now.
- [ ] **Step 4:** Commit `streaming: theme provider and Inter`.

### Task 4: Control kit

**Files:** Create in `src/ui/kit/`: `Text.tsx`, `Pressable.tsx` (scale 0.96 + pressed fill, spring-press, no ripple), `Button.tsx` (primary/secondary/text/destructive), `IconButton.tsx`, `Chip.tsx`, `Switch.tsx` (64×28 track, 40×24 thumb, accent when on, thumb stretch ×1.18), `Segmented.tsx` (with the sliding pill: travel spring stiffness 280 / damping 31.4, lift 250 / 20), `Glass.tsx` (Glass = `BlurView` intensity per DESIGN + rim + sheen; Frost = blur 24 over glassBase 65 %; Solid = surface2; falls back to Frost/Solid per the setting and when blur is unavailable), `GroupedList.tsx` + `Row.tsx` (72 min, radius 18, inset hairlines), `SearchField.tsx` (40 pill, clear fades in over `motion.fast`), `Sheet.tsx`, `Menu.tsx`, `Dialog.tsx`, `UndoBar.tsx` + `src/store/undo.ts`, `Skeleton.tsx` (1.4 s shimmer, static when reduceMotion), `EmptyState.tsx`, `index.ts`.
- Modify: `src/app/_layout.tsx` (mount `UndoBar` host in place of `ToastHost`). Callers of `store/toast.ts` switch to `showSnack({ message, undo? })`.

**Interfaces:**
- Produces: `showSnack(opts: { message: string; undo?: () => void; onCommit?: () => void; ms?: number /* default 4000 */ }): void`. A new snack commits the previous one at once (its `onCommit` runs). Everything else is the components' props, as the implementer sees fit, but every size, colour and duration comes from `useTheme()`.
- Test: `tests/undo.test.ts` for the pure queue in `store/undo.ts`:
  - `push` then `undo` calls `undo` and not `onCommit`
  - `push` then timeout calls `onCommit` once
  - `push A` then `push B` calls A's `onCommit` immediately
  - `undo` after commit does nothing
- [ ] Steps: failing undo test → implement queue → pass → build the kit components → typecheck → commit `streaming: control kit and undo bar`.

### Task 5: Floating glass tab bar

**Files:** Create `src/ui/TabBar.tsx`. Modify `src/app/(tabs)/_layout.tsx` (`tabBar={(p) => <TabBar {...p} />}`, labels Home / Search / My List / Profile). Add `contentBottomInset` to `useTheme()` for screens to pad by.
- [ ] Implement: pill-shaped Glass bar, at most 440 wide, page gutter 16, the selection pill from `Segmented`'s animation, accent tint on the selected item, snap when reduceMotion.
- [ ] Typecheck. Commit `streaming: floating glass tab bar`.

### Task 6: Theme follows the app icon

**Files:**
- Create `plugins/withThemeIcons.js`. It adds three `<activity-alias>` entries (`.LauncherZenith` enabled, `.LauncherVelvet` and `.LauncherNoir` disabled), all targeting `.MainActivity` with the MAIN/LAUNCHER filter, and removes the launcher filter from MainActivity itself. Register it in `app.json`.
- Create `modules/zenith-icon/` (Expo module, Kotlin): `setLauncher(name: string)` enables the chosen alias and disables the others with `DONT_KILL_APP`, enabling first. It skips the work if the alias is already enabled. `current(): string`.
- Create icon assets `assets/icon-{zenith,velvet,noir}.png` + adaptive foregrounds: the Z with the play-mark sign, in each theme's accent on its page. Generate them from one script, `scripts/gen-icons.mjs`, using the Z path from DESIGN.md.
- Create `src/ui/theme/iconSync.ts`: on `AppState` → `background`, it calls `setLauncher(aliasFor(settings.theme))`.
- Test: `tests/iconSync.test.ts` for the pure `aliasFor(theme)`. It maps each theme to `LauncherZenith|LauncherVelvet|LauncherNoir`, and unknown values fall back to Zenith.

**Interfaces:** `aliasFor(name: ThemeName): string`.

- [ ] Failing test → implement → pass.
- [ ] Rebuild on the emulator.
- [ ] **Check:**
  - Pick Velvet in a temporary dev toggle, or wait for Task 7.
  - The UI re-themes at once and the app stays open (`adb -e logcat -b crash` is empty).
  - Press Home: the launcher shows the Velvet icon.
  - Reopen: the app is still in Velvet.
  - Repeat with the player open: the video keeps playing through the re-theme.
- [ ] Commit `streaming: themes follow the app icon`.

### Task 7: Settings page with search

**Files:** Rewrite `src/app/(tabs)/profile.tsx` as Profile + Settings. Create `src/lib/settingsIndex.ts`.
- **Interfaces:** `interface SettingEntry { id: string; group: 'Look'|'Home'|'Player'|'My List'|'Account'; title: string; keywords: string[] }`, `SETTINGS_INDEX: SettingEntry[]`, `filterSettings(q: string): SettingEntry[]`. Matching is case- and accent-insensitive over title + keywords, and results keep group order.
- Rows (spec list, as the player can honour them):
  - Theme: three swatch tiles
  - Glass style: Segmented
  - Poster colour: Switch
  - Reduce motion: Segmented System/On/Off
  - Home rows: a sheet with Switch per row and drag to reorder (Gesture Handler + Reanimated)
  - Hero: Segmented
  - Autoplay next episode: Switch
  - Subtitle language: Menu of common languages + Off
  - Resume: Segmented
  - Gestures: the existing Switch, unchanged in behaviour
  - My List sort: Segmented
  - Account: name/email, Open Zenith Tracker, Sign out (Dialog)
- **Dropped, as the spec allows:** skip length (only the parked gestures use it) and subtitle size/background (the third-party player frames can't be styled).
- Test: `tests/settingsIndex.test.ts`:
  - `filterSettings('')` returns everything
  - `'subtit'` finds Subtitle language
  - `'colour'` and `'color'` both find Poster colour (keywords)
  - `'zzz'` gives `[]`
- [ ] Failing test → implement index → pass → build page → typecheck → commit `streaming: settings you can search`.

### Task 8: Home from your settings

**Files:** Modify `src/lib/home.ts` (add `planHome`), `src/app/(tabs)/index.tsx`, `src/components/HeroBanner.tsx`, `PosterRail.tsx`, `UpNextRail.tsx`.
- **Interfaces:** `planHome(input: { rows: HomeRowId[]; hidden: HomeRowId[]; hero: 'continue'|'pick'|'hidden'; hasContinue: boolean; hasPick: boolean; hasList: boolean }): { hero: 'continue'|'pick'|null; rows: HomeRowId[] }`.
  - Hidden rows are dropped, and so are rows with no data (`continue` without data, `myList` without data).
  - Hero `'continue'` without data falls back to `'pick'`, then to `null`.
  - Row ids map to the existing hooks: `useCatalogList('trending' | 'airing-today' | 'popular-tv' | 'popular-movies' | 'anime')`, `useForYou` → `picks` (grouped by reason as today), `mergeUpNext` → `continue`.
- Test additions in `tests/home.test.ts`:
  - order follows `rows`
  - hidden rows are removed
  - continue hero falls back
  - every row hidden + no hero → `{hero:null, rows:[]}`, and the screen then shows `EmptyState` ("Nothing on Home", "Choose rows in Settings", action → Settings)
- Screen: skeleton rails shaped like poster cards, shelf cards 150 wide, a cover ring, and a Glass "more" button on the hero.
- [ ] Failing tests → `planHome` → pass → restyle → typecheck → commit `streaming: home you can arrange`.

### Task 9: Search and My List

**Files:** Modify `src/app/(tabs)/search.tsx`, `src/app/(tabs)/list.tsx`, `src/components/StatusPicker.tsx` (becomes a kit `Sheet`). Create `src/lib/listSort.ts`.
- **Interfaces:** `sortList(items: LibraryItem[], by: Settings['listSort']): LibraryItem[]`. It's stable; `title` is locale-aware.
- Search: SearchField; a Segmented All/Series/Movies (today's `type` filter); a grid ≥140 wide; skeletons; an empty state for no results and for offline.
- My List: removing (swipe with resistance, or the menu) hides the item at once and calls `showSnack({ message: 'Removed from My List', undo, onCommit: realDelete })`. Leaving the tab doesn't cancel the commit.
- Tests:
  - `tests/listSort.test.ts`: each sort, stability, accents (`'Élite'` sorts with E)
  - `tests/undo.test.ts`: a case where an unmounted caller's `onCommit` still fires once
- [ ] Failing tests → implement → pass → restyle both screens → typecheck → commit `streaming: search and My List on the kit, undo on remove`.

### Task 10: Title page coloured by its poster

**Files:** Modify `src/app/title/[type]/[id].tsx`. Create `src/lib/posterPalette.ts`, `src/ui/CoverBlend.tsx`.
- **Interfaces:** `pagePalette(dominant: string | null, base: Palette): { page: string; raised: string; accent: string; text: string }`.
  - It works in HSL as an approximation of DESIGN.md's HCT tones: page lightness 10 %, raised 20 %, accent 80 %.
  - It walks the text lightness up in steps of 2 until `contrast(text, page) >= 4.5`.
  - Saturation under 8 % or `null` returns the base theme's page, surface2, accent and text.
  - Colours come from `react-native-image-colors` (`getColors(url, { cache: true, key: url })`), only when `settings.posterColour` is on.
- `CoverBlend`: when the poster changes, the new one fades in over the old while the page colours cross-fade over `motion.emphasised`. It snaps when the colour is cached or reduceMotion is on.
- Tests (`tests/posterPalette.test.ts`):
  - for `#FF0000`, `#00FF00`, `#202020`, `#F0F0F0` and `null`, `contrast(text, page) >= 4.5` and `contrast(accent, page) >= 4.5`
  - greyscale or `null` returns the base values
- Seasons and episodes go in a grouped list. Progress bars use the accent.
- [ ] Failing tests → implement → pass → restyle → typecheck → commit `streaming: title pages take their poster's colour`.

### Task 11: Player screen

**Files:** Modify `src/app/play/[type]/[id].tsx`, `src/player/PlayerView.tsx` (chrome only), `src/player/PlayerPanel.tsx` (becomes a kit Sheet with Segmented tabs), `src/player/SeekBar.tsx` (accent progress). `src/components/ConfirmDialog.tsx` is replaced by kit `Dialog`. Create `src/player/subtitlePick.ts`, `src/player/autoplay.ts`.
- **Interfaces:**
  - `pickSubtitle(tracks: Track[], language: string | null): number` gives -1 for Off or no match. It matches `language` case-insensitively on the prefix (`'en'` matches `'en-US'`), and the first match wins. It's applied once per new media, when tracks first arrive, so the user's manual choice afterwards sticks.
  - `nextCountdown(endedAt: number, now: number, ms = 8000): number | null` gives the seconds left, or null when done.
  - With `autoplayNext` on, `onEnded` shows an "Up next in N s" Glass card with Play now / Cancel. With it off, only the existing Next button shows.
  - With `resume: 'ask'`, a Dialog "Continue from 12:34?" offers Continue / Start over before loading. `'continue'` keeps today's behaviour.
- Tests:
  - `tests/subtitlePick.test.ts`: null → -1, `'en'` vs `['fr','en-US']` → 1, no match → -1, empty tracks → -1
  - `tests/autoplay.test.ts`: 8 → 0 → null over time
- **Don't touch** `GestureLayer.tsx` or `gestures.ts`.
- [ ] Failing tests → implement → pass → restyle → typecheck → commit `streaming: player chrome, subtitle language, autoplay countdown, resume choice`.

### Task 12: Sign-in, leftovers, no raw values

**Files:** Modify `src/app/sign-in.tsx` (Doto "ZENITH STREAMING" wordmark, logo, kit fields 46 tall, one primary button), `src/components/nav.ts` if it carries colours. Delete `src/theme.ts`, `src/components/ToastHost.tsx`, `src/store/toast.ts`, `src/components/ConfirmDialog.tsx`. Create `tests/noRawValues.test.ts`.
- `noRawValues` test: it scans `src/app/**`, `src/components/**` and `src/player/*.tsx` and fails on:
  - a hex colour literal
  - `fontSize: <number>`
  - `fontWeight`
  - `borderRadius: <number>`
  - `duration: <number>`

  Each hit is listed with file:line. The allow-list is only `src/ui/**` and generated files.
- [ ] Write the test, watch it list the leftovers, and fix each. When it passes, run typecheck. Commit `streaming: sign-in on the family look; no raw values outside the theme`.

### Task 13: Checkpoint on the emulator

- [ ] Rebuild and install on `zenith_test`.
- [ ] Walk every screen in all three themes and all three glass styles, plus reduce motion on.
- [ ] Check the five Review Focus cases.
- [ ] Check every "Keeps" item:
  - Sign-in
  - Search
  - Adding to and removing from My List
  - Up Next syncing with Tracker
  - A "Watch in Streaming" deep link
  - Playing an episode, server switch, check-off at 90 %
  - Ad blocking
  - Open Zenith Tracker
- [ ] `logcat -b crash` is empty, `npm test` and `npm run typecheck` pass.
- [ ] Screenshots of Home / Title / Settings in each theme go to Salim.
