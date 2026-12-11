# Zenith Tracker Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. (Salim: no subagents — executing-plans.)

**Goal:** Bring Zenith Tracker onto the Zenith family design with six themes, a searchable settings page and the Streaming control kit, keeping every feature and the web build.

**Architecture:** This is the same architecture as Streaming (`2026-12-06-streaming-redesign.md`), copied into `zenith-client/src/ui/` and adapted.
- **Theme:** the theme is runtime state, read through `useTheme()` / `makeStyles()`.
- **Settings:** one persisted settings store holds Look and Library. Up Next keeps its existing `store/prefs.ts`.
- **Screens:** the 40 files that import the static `@/theme` move onto the hook.
- **Components:** Tracker's own components (`Text`, `Button`, `Chip`, `Segmented`, …) keep their public props, so screens change little, but they draw with the theme.

**Tech Stack:** Expo 57, RN 0.86, Reanimated 4.5, Gesture Handler 2.32 (builder API `Gesture.Pan()`), Ionicons, react-native-svg, `@expo-google-fonts/inter` + `doto`, `expo-blur`, `react-native-image-colors` (new). Tests: `npm test` (node --test).

**Spec:** `docs/superpowers/specs/2026-12-06-tracker-redesign-design.md`. Source to copy from: `stream-client/src/ui/**`, `stream-client/src/store/{settingsModel,snackQueue,snack,pendingRemoval}.ts`, `stream-client/src/lib/{settingsIndex,posterPalette}.ts`, `stream-client/plugins/withThemeIcons.js`, `stream-client/modules/zenith-icon`, `stream-client/scripts/gen-icons.mjs`.

## Global Constraints

- Work only in `zenith-client/`; no server changes. Branch `feat/tracker-redesign`, cut from `feat/streaming-redesign`. Don't stage `server/`. Don't push.
- The theme values are fixed by the spec table. Default theme: `zenith`. Every accent passes 4.5:1 on its page; `onAccent` passes 4.5:1 on the accent.
- The type, spacing, radius and motion tokens are identical to Streaming's `src/ui/theme/tokens.ts`.
- **No new haptics.** Existing `Haptics` calls stay.
- **Web keeps working:**
  - the icon switch is a no-op on web
  - blur uses `expo-blur`'s web support
  - `.web.tsx` files stay
- Gradle: `systemd-run --user --scope -p MemoryMax=12G -p MemorySwapMax=0`, with `--max-workers=2` (the emulator hangs under heavier load).
- Pure modules import each other with `.ts` extensions (`allowImportingTsExtensions`) so node tests can load them.

## Review Focus

1. **Guest mode (signed out):**
   - Settings shows Sign in / Create account instead of the account rows.
   - Theme and Look still work.
   - Tested in Task 7 (settingsIndex: account rows depend on session) and the Task 11 walk.
2. **Web:**
   - `startIconSync` does nothing.
   - Blur falls back.
   - The app loads in `npm run web` without a native-module crash.
   - Checked in Task 11.
3. **Older saved prefs** (`zenith-prefs` zustand store) keep the user's Up Next sort and kind after the update. Checked in Task 2: settings never touch the prefs key.
4. **Six themes:** every accent and its `onAccent` stay readable. Tested in Task 1.
5. **Undo on Up Next check-off and removals** still works through the snack facade. Tested in Task 4 (snack queue tests, copied).

---

### Task 1: Six themes

**Files:**
- Create `src/ui/theme/{themes,contrast,tokens}.ts` (contrast and tokens copied as-is).
- Test `tests/themes.test.ts`.

**Interfaces:** `ThemeName = 'zenith'|'ink'|'moss'|'sakura'|'lamplight'|'slate'`, `THEMES`, `THEME_NAMES`, `THEME_LABELS`, `DEFAULT_THEME`. `Palette` is Streaming's, plus `warn: '#F2B45C'` (the shared amber for "airs soon").

- [ ] **Step 1: Failing test.** Pin the spec's accent and page values for all six themes. For each theme, assert:
  - `contrast(accent, page) >= 4.5`
  - `contrast(text, page) >= 4.5`
  - `contrast(textSecondary, surface2) >= 4.5`
  - `contrast(onAccent, accent) >= 4.5`
  - surfaces brighten from page to s4
- [ ] **Step 2:** `npm test` fails.
- [ ] **Step 3:** Implement. s1–s3 come from the spec table. s4 = s3 + about 12 per channel. glassBase sits between page and s1. glow = the accent darkened by about 15 %.
- [ ] **Step 4:** Tests pass.
- [ ] **Step 5:** Commit `tracker: six themes`.

### Task 2: Settings store

**Files:**
- Create `src/store/{settingsModel,settings}.ts`.
- Test `tests/settings.test.ts`.

**Interfaces:** `Settings { theme; glass; posterColour; reduceMotion; librarySort: 'recent'|'title'|'added' }`, `mergeSettings(saved: unknown): Settings`, `patchSettings`, `useSettings`, `setSettings`, `useSettingsLoaded`. Storage key `zenith-tracker:settings` (never the old `zenith-prefs` key).

- [ ] **Step 1: Failing tests.**
  - undefined or corrupt input gives the defaults
  - an unknown theme gives `'zenith'`
  - `'ink'` stays `'ink'`
  - wrong types are ignored
  - `patchSettings` keeps the other fields
- [ ] **Steps 2–5:** Run, fail, implement, pass, then commit `tracker: settings store`.

### Task 3: Theme hook, fonts, root layout

**Files:**
- Copy `useTheme.ts`, `reducedMotion.ts`, `index.ts`.
- Modify `src/app/_layout.tsx`:
  - load Inter and Doto, holding the splash until fonts and settings are ready
  - page colour from the theme
- Add the deps: `npx expo install @expo-google-fonts/inter @expo-google-fonts/doto expo-blur react-native-image-colors`.

**Interfaces:** same as Streaming, with these derived roles added to `t.c` in `useTheme`:
- `accentSoft` = accent at 14 %
- `accentDeep` = accent mixed 18 % into s2
- `warnSoft`
- `destructiveSoft`

- [ ] Implement.
- [ ] Typecheck.
- [ ] Commit `tracker: theme hook and Inter`.

### Task 4: Kit

**Files:**
- Copy `src/ui/kit/**` and `src/store/{snackQueue,snack}.ts`.
- Tests: copy `tests/undo.test.ts` and `tests/pressLayout.test.ts`.

**Adaptations:**
- Icon props become Ionicons names (`icon?: keyof typeof Ionicons.glyphMap`).
- `Sheet` and the drag code use `Gesture.Pan()` + `GestureDetector`.
- `store/toast.ts` keeps its API, as a facade over `showSnack`. Tracker callers pass `{ label, onPress }` actions, which map to `undo`.

- [ ] Copy the tests and run them: fail (modules missing).
- [ ] Copy and adapt the code.
- [ ] Tests and typecheck pass.
- [ ] Commit `tracker: control kit and undo bar`.

### Task 5: Move every screen and component onto the theme

**Files:** the 40 importers of `@/theme`, all under `src/app/**` and `src/components/**`.

- **Colour mapping:**
  - teal and tealStrong → accent
  - onTeal → onAccent
  - background → page
  - surface → surface2
  - surfaceRaised → surface3
  - surfacePressed → fillPressed
  - border → outline
  - borderStrong → fillSelected
  - textMuted → textSecondary
  - textFaint → textTertiary
  - tealSoft → accentSoft
  - tealDeep → accentDeep
  - amber → warn
  - danger → destructive
  - the *Soft roles → the derived ones
- **Type mapping** (old variant → family token):
  - display → largeTitle
  - title → pageTitle
  - heading → rowTitle
  - body → body
  - bodyStrong → label
  - caption → meta
  - micro → badge (no uppercase)
- Tracker's `Text` component keeps its `variant`/`tone` props and maps them onto the family tokens.
- The `StyleSheet.create` → `makeStyles` conversion is the same as Streaming's player task.
- `ToastHost` is replaced by `UndoBar`.

- [ ] Convert file by file, running typecheck as you go.
- [ ] `npm test` and typecheck pass.
- [ ] Commit `tracker: every screen follows the theme`.

### Task 6: Floating glass tab bar

- Copy `src/ui/TabBar.tsx`, adapted to Tracker's four tabs and Ionicons outline/filled icons.
- Copy `useContentBottomInset`.
- Screens pad by it.
- Commit `tracker: floating glass tab bar`.

### Task 7: Themes follow the app icon; settings page

**Files:**
- `scripts/gen-icons.mjs`: six themes; the Tracker **dot** sign (`circle cx=86 cy=38 r=6`) in place of the play mark.
- `plugins/withThemeIcons.js`: six aliases.
- `modules/zenith-icon`: six aliases, and `LauncherZenith` stays the manifest default.
- `src/ui/theme/{iconAlias,iconSync}.ts`: `iconSync` is a no-op when `Platform.OS === 'web'`.
- `src/ui/ZenithMark.tsx`: with the dot.
- `src/features/settings/ThemePicker.tsx`: six marks in a 3×2 grid.
- `src/lib/settingsIndex.ts`
- `src/app/settings.tsx`: rewritten as grouped groups with search. It keeps every existing row: account, Trakt, specials, ad privacy, privacy policy, sign out. Up Next sort and kind come from `store/prefs`.

**Tests:**
- `tests/iconSync.test.ts`: six themes map to six aliases; unknown → Zenith.
- `tests/settingsIndex.test.ts`: empty → all; `'trakt'` finds Trakt; `'colour'`/`'color'`; accents; `'zzz'` → [].

- [ ] Failing tests.
- [ ] Implement.
- [ ] Pass.
- [ ] Commit `tracker: six themes follow the icon; settings you can search`.

### Task 8: Title pages take the poster's colour

- Copy `src/lib/posterPalette.ts` and its test.
- Copy `usePosterPalette`.
- Apply to `src/app/title/[type]/[id].tsx` (page background, text, accent, chips) and `season/[id]/[season].tsx`.
- Commit `tracker: title pages take their poster's colour`.

### Task 9: Sign-in wording and the remove undo

- In `src/app/auth.tsx`, drop any wording that makes Tracker the main app, and add the line "One Zenith account works in Zenith Tracker and Zenith Streaming, whichever you start with."
- Where `Alert`/confirm guards a library removal, use the pending-removal undo pattern from Streaming. Copy `store/pendingRemoval.ts` and use `useRemoveWithUndo` with `mutateAsync`.
- Commit `tracker: sign-in wording; undo on remove`.

### Task 10: No raw values

- Copy `tests/noRawValues.test.ts`. Scan `app`, `components` and `features`; skip only generated files.
- Fix every hit.
- Delete `src/theme.ts` once nothing imports it.
- Commit `tracker: no raw values outside the theme`.

### Task 11: Check on web and the emulator

- [ ] `npm run web` loads, checked in the Browser pane: tabs, settings, three themes.
- [ ] Android: prebuild, then build with `--max-workers=2` and install on `zenith_test`.
- [ ] Walk the screens in all six themes.
- [ ] Icon switch.
- [ ] Guest mode.
- [ ] Undo on Up Next check-off.
- [ ] No crashes in `logcat -b crash`.
- [ ] Send Salim screenshots.
