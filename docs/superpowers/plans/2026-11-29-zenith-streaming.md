# Zenith Streaming and Tracker Discovery: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build three things:
- server support for saved positions, personal picks and kind-matched recommendations
- endless lists, Best match, positions and a Watch button in Zenith Tracker
- a new app, Zenith Streaming, with its own player, synced through the same server

**Architecture:**
- `server/` (Express + MongoDB) gains:
  - a `Position` model and `/api/positions` routes
  - `/catalog/for-you`
  - kind-matched recommendations and `imdbId`

  Its pure logic goes in `server/src/lib/*.js` with `node:test` tests.
- `zenith-client/` (SDK 57) gets client-side changes only.
- `stream-client/` is a new Expo SDK 58 app. It:
  - copies Zenith's API client and data hooks
  - adapts Salim's own player code from Lwedflix's phone app
  - gets a freshly written in-frame script and ad-block list

  Its pure logic is tested with `node --test` on `.ts` files, as in Lwedflix's phone app.

**Tech Stack:**
- Node 20+, Express, Mongoose, zod, `node:test` + mongodb-memory-server
- Expo SDK 57 (Tracker) and SDK 58 (Streaming), React Native 0.88, Expo Router
- TanStack Query v5, Zustand
- react-native-webview 14.0.1 (patched), react-native-gesture-handler 3.3, Reanimated 4.7
- Kotlin (Expo Modules API)

**Spec:** `docs/superpowers/specs/2026-11-29-zenith-watching-and-discovery-design.md`

## Global Constraints

- **Lwedflix stays separate.** Never open, copy or paste from Lwedflix's
  `electron/preload.js`, `electron/playerProtocol.js`, `electron/adblock.js`,
  `src/lib/watchRoom.ts` or any other file not listed under "Salim's files" in
  Task 8. Nothing is generated from Lwedflix, and there is no sync script.
- **Salim's files** (reusable as a starting point, all authored by Salim May in
  `../lwedflix/mobile/`): `player/{PlayerView,PlayerPanel,GestureLayer,SeekBar}.tsx`,
  `player/{gestures,device,playerSettings,navigation,types,bridge}.ts`,
  `player/{shim.js,wrapper.html}`, `patches/react-native-webview+14.0.1.patch`,
  `plugins/withAdBlock.js`, and the Kotlin brightness/volume functions in
  `modules/lwf-downloads/.../LwfDownloadsModule.kt`.
- **Zenith Streaming has no ads, anywhere.** No AdMob, no tracking-transparency
  plugin.
- **Nothing Zenith Tracker has is removed or simplified.** That includes swipe
  to mark watched, Undo, Trakt, guest mode, stats, the offline banner and the
  ad code (which stays dormant).
- **A watch is counted once.** Check-off uses the existing
  `POST /library/:id/progress` action, never a new write path.
- **Identity:** app name "Zenith Streaming", package
  `com.salimmay.zenith.streaming`, scheme `zenithstreaming`.
- **Look:** background `#07090A`, accent teal `#4FD1C5`, white Play buttons,
  bold condensed titles.
- **Thresholds:**
  - check-off and finished at 90 % of duration
  - positions under 30 s aren't saved
  - positions saved every 10 s, and on pause or leave
  - for-you uses at most 20 seeds, 20 picks per page, a 50-vote minimum and a
    genre boost of 0.25 per shared top-5 genre
  - "You may also like" lists 12 titles, with at most 2 of the other kind
- **Android only** for the Streaming player this round.
- **Memory-capped Android builds:**
  `./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --no-daemon --max-workers=2 -Pkotlin.compiler.execution.strategy=in-process`.
- Don't touch the uncommitted `server/package.json`, `package-lock.json` or
  `vercel.json` changes in the working tree. They're Salim's; leave them out of
  every commit.

## Review Focus

- **Declining "Mark everything up to S3 E1?"** must leave the library unchanged,
  including the title's status. The server's `set` would change both, so no
  progress call may be sent (Task 10, `checkOffDecision`).
- **A frame or server page sending forged or oversized player messages** (huge
  numbers, unknown commands, long strings) must be dropped, not passed to the
  app (Task 9, `checkState`).
- **The same title in both Up Next and recent positions** shows once on Home,
  with its position (Task 11, `mergeUpNext`).
- **A new user with an empty library** gets Trending with the "Add a few shows"
  hint on Best match and the banner, never an error or an empty screen
  (Tasks 3, 5, 11).
- **An anime with only live-action TMDB recommendations** still gets an
  anime-first list, topped up from similar and discover (Task 2).

---

### Task 1: IMDb ids in title details

**Files:**
- Modify: `server/src/routes/catalog.js` (the `/tv/:id` and `/movie/:id` handlers)
- Test: `server/test/api.test.js`

**Interfaces:**
- Produces: `imdbId: string | null` on the TV and movie details responses.

- [ ] **Step 1:** Add a test: stub `tmdb.tv` to return `external_ids: { imdb_id: 'tt123' }`, then assert `GET /api/catalog/tv/101` has `body.imdbId === 'tt123'`. Do the same for a movie with `imdb_id: 'tt456'` at the top level of TMDB's movie response.
- [ ] **Step 2:** Run `cd server && npm test`. Expected: FAIL (`imdbId` undefined).
- [ ] **Step 3:** In the handlers, request `external_ids` in the TV `append_to_response` and read `t.external_ids?.imdb_id ?? null`. For movies, read `m.imdb_id ?? null`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(server): imdbId in title details`.

### Task 2: "You may also like" by kind

**Files:**
- Create: `server/src/lib/recommend.js`
- Modify: `server/src/routes/catalog.js` (the `/tv/:id` recommendations)
- Test: `server/test/recommend.test.js`

**Interfaces:**
- Produces: `matchKind(titleIsAnime: boolean, lists: CatalogItem[][], selfId: number, size = 12, maxOther = 2): CatalogItem[]`.
  - `lists` are in priority order: recommendations, similar, discover.
  - Items carry `isAnime`.

- [ ] **Step 1: Write the tests.**
  - Anime title, recommendations `[L1, A1, L2, L3, A2]` (L = live action, A = anime), similar `[A3]`, discover `[A4…A20]`: the result starts `[A1, A2, A3, A4…]` and contains exactly `L1, L2` among the non-anime (the first two in TMDB order).
  - The result has 12 items, never `selfId`, no duplicates.
  - A non-anime title with recommendations containing 5 anime keeps at most 2 anime.
  - When all lists together hold fewer than 12, it returns what exists.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `matchKind`.**
  - Same-kind items keep their list order.
  - The first `maxOther` other-kind items from the first list are appended after the same-kind items.
  - Trim to `size`.
- [ ] **Step 4: Wire it into `/tv/:id`.**
  - Only when the same-kind count in the recommendations is below 12, fetch `/tv/:id/similar` and then discover: `with_genres` = the title's genre ids plus 16, `with_origin_country=JP` for anime, `sort_by=popularity.desc`.
  - Use `tmdb.get` with `TTL.show`, and map through the existing `slim`.
  - Movies are unchanged.
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6:** Commit: `feat(server): recommendations match the title's kind`.

### Task 3: Personal picks (`/catalog/for-you`)

**Files:**
- Create: `server/src/lib/forYou.js`
- Modify: `server/src/routes/catalog.js` (new `POST /for-you`)
- Test: `server/test/forYou.test.js`, plus an end-to-end case in `server/test/api.test.js`

**Interfaces:**
- Produces:
  - `scorePicks(seeds: Seed[], recs: Map<string, CatalogItemWithGenreIds[]>, exclude: Set<string>, topGenres: number[]): Pick[]`
  - `Seed = { tmdbId, mediaType, weight, name }`
  - map keys are `${mediaType}:${tmdbId}`
  - `Pick = CatalogItem & { score: number; reason: { tmdbId, mediaType, name } }`
- Produces (HTTP): `POST /api/catalog/for-you?page=N`, body `{ seeds, exclude }`. It returns:
  - normally: `{ page, totalPages, results: Pick[] }`
  - when `seeds` is empty: `{ empty: true, page: 1, totalPages: 0, results: [] }`

  Validation: at most 200 seeds and 2000 excludes.
- Produces: `topGenres(seeds, recs): number[]`, the 5 genre ids with the highest weighted count across all candidates' `genre_ids`. Each occurrence counts the recommending seed's weight. This approximates taste with no extra TMDB calls.

- [ ] **Step 1: Write the tests.**
  - Two seeds (weight 3 "Dark", weight 1 "Lost") both recommend X: X's score is 4 × the genre factor.
  - X sharing 2 top genres has factor 1.5.
  - The reason is "Dark", the highest-weight recommender.
  - Excluded ids never appear.
  - A candidate with `vote_count` 49 is dropped.
  - Only the top 20 seeds by weight are used.
  - Ties are broken by TMDB popularity.
  - `topGenres`: with seed A (weight 3) recommending items of genre 18 and seed B (weight 1) recommending items of genre 35, genre 18 ranks first.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement `scorePicks`, then the route.**
  - Use `tmdb.mapLimit(seeds, 4, …)` to fetch each seed's `/tv|movie/:id/recommendations` page 1 with `TTL.show`.
  - Slice to 20 per page.
- [ ] **Step 4:** Add an end-to-end test: `POST /catalog/for-you` with `{ seeds: [] }` returns `empty: true`.
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6:** Commit: `feat(server): personal picks with reasons`.

### Task 4: Saved positions

**Files:**
- Create: `server/src/models/Position.js`, `server/src/routes/positions.js`
- Modify: `server/src/app.js`. Mount with `app.use('/api/positions', requireAuth, db, require('./routes/positions'))` next to library.
- Test: `server/test/positions.test.js` (same harness as `api.test.js`)

**Interfaces:**
- Produces:
  - `Position { _id, userId, tmdbId, mediaType: 'tv'|'movie', season: number|null, episode: number|null, seconds, duration, updatedAt }`
  - a unique index on `{ userId, tmdbId, mediaType, season, episode }`
- Produces (HTTP):

  | Route | Behaviour |
  | --- | --- |
  | `PUT /api/positions` | Body `{ tmdbId, mediaType, season?, episode?, seconds, duration }`. Returns `{ position }`. When `seconds < 30`, returns `{ position: null }` without saving. When `seconds >= 0.9 * duration`, deletes it and returns `{ position: null, finished: true }`. |
  | `GET /api/positions?tmdbId=&mediaType=` | Returns `{ positions: Position[] }`. |
  | `GET /api/positions/recent?limit=20` | Returns `{ positions: Position[] }`, newest first. `limit` is capped at 50. |
  | `DELETE /api/positions/:id` | Returns `{ ok: true }`, or 404 when it isn't the user's. |

- [ ] **Step 1: Write the tests.**
  - An upsert followed by another upsert keeps one document.
  - 29 s isn't saved.
  - 91 % deletes an existing position and returns `finished`.
  - `recent` is newest first and only has the caller's positions.
  - Another user's `DELETE` returns 404.
  - Without a token, 401.
  - `seconds` greater than `duration` is rejected with 400.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the model and routes with `validate` and zod, following `routes/library.js`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(server): saved playback positions`.

### Task 5: Tracker: endless lists and Best match chips

**Files:**
- Create: `zenith-client/src/lib/seeds.ts`
- Test: `zenith-client/tests/seeds.test.ts`
- Modify:
  - `zenith-client/src/data/catalog.ts` (`useCatalogList` becomes infinite; add `useForYou`)
  - `zenith-client/src/app/search.tsx` (chips: Best match · Trending · TV Shows · Movies)
  - `zenith-client/src/lib/types.ts` (`Pick`, `ForYouPage`)
  - `zenith-client/package.json`: add `"test": "node --test tests/*.test.ts"`
- Modify: every caller of `useCatalogList`. Read `data.pages.flatMap(p => p.results)`.

**Interfaces:**
- Consumes: `POST /catalog/for-you` (Task 3).
- Produces:
  - `buildSeeds(items: LibraryItem[], now: Date): { seeds: Seed[]; exclude: { tmdbId: number; mediaType: MediaType }[] }`
    - Seeds are titles watching, completed or rated at least 7.
    - Weight: 3 for rating ≥ 9, 2 for rating 7–8, otherwise 1. Add 1 if `lastWatchedAt` is within 30 days.
    - Exclude is every item.
    - `name` is the item's `showName`.
  - `useForYou()` (infinite) and `useCatalogList(list)` (infinite)
- `stream-client` copies these.

- [ ] **Step 1: Write the tests.**
  - Rating 9 + watched 3 days ago gives weight 4.
  - Plan-to-watch with no rating isn't a seed but is excluded.
  - A dropped title is excluded and isn't a seed.
  - Completed with rating 7 gives weight 2.
- [ ] **Step 2:** Run `cd zenith-client && npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `buildSeeds`. Run the tests. Expected: PASS.
- [ ] **Step 4: Search screen.**
  - Before typing: Best match uses `useForYou` (grid rows show the reason "Because you watched X"; on `empty`, show Trending with the hint "Add a few shows to get picks for you"). Trending uses `useCatalogList('trending')`, TV Shows uses `'trending-tv'`, Movies uses `'trending-movies'`.
  - Load the next page with `onEndReachedThreshold` about 5 rows.
  - After typing: Best match and Trending use `multi`; TV Shows and Movies filter as today.
- [ ] **Step 5:** Run `npm run typecheck && npm test`. Expected: pass.
- [ ] **Step 6: Check in the app** (web or device): Trending keeps loading past 40 titles, and Best match shows reasons.
- [ ] **Step 7:** Commit: `feat(tracker): endless lists and Best match picks`.

### Task 6: Tracker: positions and the Watch button

**Files:**
- Create:
  - `zenith-client/src/data/positions.ts`
  - `zenith-client/src/lib/watchLink.ts`
  - `zenith-client/plugins/withStreamingQuery.js`
- Modify:
  - `zenith-client/src/components/UpNextCard.tsx`
  - `zenith-client/src/app/episode/[id]/[season]/[episode].tsx`
  - `zenith-client/src/app/title/[type]/[id].tsx` (movie)
  - `zenith-client/app.json` (add the plugin)
- Test: `zenith-client/tests/watchLink.test.ts`

**Interfaces:**
- Consumes: `GET /positions?tmdbId=&mediaType=` and `GET /positions/recent` (Task 4).
- Produces:
  - `useTitlePositions(mediaType, tmdbId)` and `useRecentPositions()`, enabled only when signed in.
  - `watchUrl(type: 'tv'|'movie', id: number, season?: number, episode?: number): string`, which builds `zenithstreaming://play/tv/{id}?season={s}&episode={e}` or `zenithstreaming://play/movie/{id}`.
  - `useStreamingInstalled(): boolean`, using `Linking.canOpenURL('zenithstreaming://')`.
  - The plugin adds `<queries><intent><action android:name="android.intent.action.VIEW"/><data android:scheme="zenithstreaming"/></intent></queries>` to the manifest.
  - Position text: `"S2 E5 · 32 min in"` (minutes = floor(seconds / 60), and `"1 h 05 min in"` from 60 min).

- [ ] **Step 1:** Write tests for `watchUrl` (TV with season and episode, movie) and for `positionLabel(seconds)` at 59 s, 32 min and 65 min. Run them. Expected: FAIL.
- [ ] **Step 2:** Implement both. Run them. Expected: PASS.
- [ ] **Step 3: UI.**
  - Up Next card: label and a thin teal bar (`seconds / duration`) when the next episode has a position.
  - Episode sheet and movie page: the same.
  - A **Watch** button next to the existing actions, rendered only when `useStreamingInstalled()`.
  - Keep every existing control.
- [ ] **Step 4:** Run `npm run typecheck && npm test`. Expected: pass.
- [ ] **Step 5:** Commit: `feat(tracker): where you stopped, and Watch in Zenith Streaming`.

### Task 7: Streaming: app scaffold, identity, sign-in, tabs

**Files:**
- Create `stream-client/` with `npx create-expo-app@latest stream-client --template blank-typescript`, then align versions with SDK 58: expo-router, react-native 0.88, gesture-handler 3.3, Reanimated 4.7, react-native-webview 14.0.1, expo-keep-awake, expo-haptics, expo-image, lucide-react-native, patch-package, TanStack Query, Zustand, AsyncStorage.
- Create:
  - `stream-client/app.json` (name, package, scheme, dark, `orientation: default`, no AdMob)
  - `stream-client/src/theme.ts` (the Global Constraints colours)
  - `stream-client/plugins/withReleaseSigning.js`, reading `ZENITH_STREAMING_UPLOAD_STORE_FILE`, `_PASSWORD`, `_KEY_ALIAS` and `_KEY_PASSWORD` from `~/.gradle/gradle.properties`, modelled on `zenith-client/plugins/withReleaseSigning.js`
- Copy, each with a first-line comment `// Copied from zenith-client/<path>`:
  - `src/lib/api.ts`, `src/lib/types.ts`, `src/lib/format.ts`, `src/lib/network.ts`
  - `src/store/session.ts`, `src/store/toast.ts`
  - `src/data/catalog.ts`, `src/data/library.ts` (guest-only paths removed), `src/data/positions.ts`
  - `src/lib/seeds.ts`
- Create:
  - `stream-client/src/app/_layout.tsx` (QueryClient, auth gate: no session means `/sign-in`)
  - `src/app/sign-in.tsx` (email and password against `/auth/login`, matching Tracker's request shape)
  - `src/app/(tabs)/_layout.tsx` with Home · Search · My list · Profile (placeholders for now)
- Create: `stream-client/RELEASE.md` with the `keytool -genkeypair -v -keystore zenith-streaming.jks -alias zenith-streaming -keyalg RSA -keysize 2048 -validity 10000` command, for Salim to run himself.

**Interfaces:**
- Produces: the tab routes `(tabs)/index`, `(tabs)/search`, `(tabs)/list` and `(tabs)/profile`; the `useSession()` store; `api()` against the same base URL as Tracker.

- [ ] **Step 1:** Scaffold, install, copy, add the files above.
- [ ] **Step 2:** Run `cd stream-client && npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 3:** Run `npx expo prebuild -p android` and do a debug build with the memory cap. Install it on the phone, sign in with a Zenith account, and see the four tabs. Expected: signed in, tabs visible, no ads.
- [ ] **Step 4:** Commit: `feat(streaming): app scaffold, identity, sign-in and tabs`.

### Task 8: Streaming: player UI, WebView patch, blocklist, native module

**Files:**
- Copy into `stream-client/src/player/` from Salim's files (Global Constraints), then adapt:
  - `PlayerView.tsx`, `PlayerPanel.tsx`, `GestureLayer.tsx`, `SeekBar.tsx`
  - `gestures.ts`, `device.ts`, `playerSettings.ts`, `navigation.ts`, `types.ts`
  - their tests `gestures.test.ts`
- Copy to `stream-client/patches/react-native-webview+14.0.1.patch` and `stream-client/plugins/withAdBlock.js`. Change the plugin so it reads the list from `src/player/blocklist.ts`'s exported array, via a generated `blocklist.json` written by `scripts/blocklist.mjs`.
- Create: `stream-client/src/player/blocklist.ts`, Zenith's own list:
  - ad exchanges, popunder and tracker domains from public lists (EasyList / Peter Lowe's), with attribution in the header
  - no stream hosts
  - subdomains covered by matching
- Create: `stream-client/src/player/servers.ts`, Zenith's own server list: `{ name, url, type: 'tmdb'|'imdb', origins? }[]` and `embedUrl(server, type, id, season, episode, imdbId?)`. The URLs are facts of each provider and are written fresh.
- Create: `stream-client/modules/zenith-player/` (Expo module, Android only), containing `getBrightness`, `setBrightness`, `resetBrightness`, `getVolume` and `setVolume` from Salim's Kotlin, plus `index.ts`.
- Adapt:
  - Remove every import of `@shared/*`, `@/downloads/*`, `@/lib/auth` and watch-room code.
  - Write `formatTimestamp(seconds)` fresh in `src/lib/format.ts` (`h:mm:ss`, or `m:ss` under an hour).
  - Map `@/theme` names to `stream-client/src/theme.ts`, with teal as the accent.

**Interfaces:**
- Consumes: `buildFrameScript()` and the wrapper HTML from Task 9 (placeholder strings until then).
- Produces: `<PlayerView media={{ type, id, season, episode, imdbId, title }} startAt={seconds} onState={(s: PlayerState) => void} onEnded onNext />`, the same props as Salim's version minus party and download props.

- [ ] **Step 1:** Copy, adapt and remove the dependencies listed above.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm test` (the gestures tests). Expected: pass.
- [ ] **Step 3:** Commit: `feat(streaming): player UI, ad-blocking WebView and brightness/volume`.

### Task 9: Streaming: the in-frame script and message protocol (written fresh)

**Files:**
- Create: `stream-client/src/player/frame.js`. It is plain JavaScript injected at document start in every frame (through the patch's per-frame script), and implements the six behaviours in the spec's "in-frame script" section.
- Create: `stream-client/src/player/protocol.ts`, pure checks shared by tests and the app.
- Modify: `stream-client/src/player/wrapper.html` (adapted from Salim's). It hosts the server iframe and relays frame messages to `ReactNativeWebView.postMessage`, and app commands to the frame holding the stream.
- Modify: `stream-client/src/player/bridge.ts`. It exports `FRAME_SCRIPT` (built from `frame.js` by `scripts/frame.mjs`, plus the blocklist) and `WRAPPER_HTML`.
- Test: `stream-client/tests/protocol.test.ts`

**Interfaces:**
- Produces:
  - `checkCommand(input: unknown): PlayerCommand | null`, which allows only the spec's command table. Bounds: `seek` 0–86400, `seekBy` −3600–3600, `setRate` 0.25–4, `setVolume` 0–1, `setTrack` −1–50 integer, `clean` boolean.
  - `checkState(input: unknown): PlayerState | null`. Numbers must be finite and within 0–86400, `rate` 0.25–4, booleans strict, at most 50 tracks with labels cut to 80 characters, `event` one of `'state' | 'gone' | 'unplayable'`.

- [ ] **Step 1: Write the tests.**
  - Unknown command gives `null`.
  - `seek: 1e12` gives `null`.
  - `setRate: 2` passes.
  - A state with `currentTime: NaN` gives `null`.
  - A state with 500 tracks gives `null`.
  - A 10 000-character label is cut to 80.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `protocol.ts`. Run it. Expected: PASS.
- [ ] **Step 4:** Implement `frame.js` and the wrapper relay, from the spec's behaviour list only.
- [ ] **Step 5:** Check on the phone: a movie plays on at least 2 servers, the controls work (play, seek, ±10 s, speed, subtitles), server controls are hidden and restored by the switch, and no ad popups appear. Screenshot each.
- [ ] **Step 6:** Commit: `feat(streaming): own in-frame player script and checked protocol`.

### Task 10: Streaming: play screen, positions, check-off, deep link

**Files:**
- Create:
  - `stream-client/src/app/play/[type]/[id].tsx` (params `season`, `episode`; landscape fullscreen)
  - `stream-client/src/lib/checkOff.ts`
  - `stream-client/src/data/playback.ts`
- Test: `stream-client/tests/checkOff.test.ts`

**Interfaces:**
- Consumes:
  - `PUT /positions` (Task 4)
  - `POST /library` (add), `PATCH /library/:id` (status), `POST /library/:id/progress` (`set` / mark watched), `DELETE /library/:id` (from the copied `library.ts`)
- Produces:
  - `checkOffDecision(entry: LibraryItem | null, played: { type: 'tv'|'movie'; season?: number; episode?: number }): { kind: 'auto' } | { kind: 'ask'; upTo: { season: number; episode: number } } | { kind: 'none' }`.
    - TV untracked: `auto` for S1 E1, otherwise `ask`.
    - Exactly the next episode: `auto`.
    - Further ahead: `ask`.
    - At or before progress: `none`.
    - Movie not yet watched: `auto`. Already watched: `none`.
  - `undoPlan(before: LibraryItem | null): UndoStep[]`. Steps: `remove` when the title was untracked; otherwise `status` (restore the previous status) and `progress` (`set` to the old season and episode).
  - The deep link `zenithstreaming://play/...` opens this screen (Expo Router handles it from the scheme).

- [ ] **Step 1: Write the tests** for every `checkOffDecision` branch above. Include a dropped title on the exact next episode, which gives `auto`. Write `undoPlan` tests for an untracked title (`[remove]`) and a paused one (`[status paused, progress S1 E3]`).
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Run it. Expected: PASS.
- [ ] **Step 4: Screen.**
  - Load the title's positions and seek to `startAt`.
  - Save every 10 s and on pause, background and unmount.
  - At the first 90 %: `auto` adds or sets the status as needed, then sends progress, with an Undo toast running `undoPlan`. `ask` shows the dialog "Mark everything up to S3 E1 as watched?", and on No sends nothing. `none` does nothing.
  - Next episode near the end crosses into the next season using the season data.
- [ ] **Step 5:** Check on the phone:
  - Watch S1 E1 of a tracked show past 90 %. Tracker's Up Next moves on.
  - Stop at 32 min. Tracker shows "32 min in", and reopening resumes there.
  - Tracker's Watch button opens this screen on that episode.
  - Decline the jump-ahead prompt. The library is unchanged.
- [ ] **Step 6:** Commit: `feat(streaming): play screen with resume, check-off and Next episode`.

### Task 11: Streaming: Home (A + B mix)

**Files:**
- Create:
  - `stream-client/src/app/(tabs)/index.tsx`
  - `stream-client/src/components/{HeroBanner,UpNextRail,PosterRail}.tsx`
  - `stream-client/src/lib/home.ts`
- Test: `stream-client/tests/home.test.ts`

**Interfaces:**
- Consumes: `useUpNext()`, `useRecentPositions()`, `useForYou()`, `useCatalogList('trending' | 'anime' | 'popular-movies')`.
- Produces:
  - `mergeUpNext(upNext: UpNextEntry[], recent: Position[]): UpNextCardData[]`. One card per title: Up Next entries in their order, each with its matching position; then recent positions for titles not already shown (movies included), newest first.
  - `bannerPick(picks: Pick[], day: number): Pick | null`, which returns `picks[day % min(5, picks.length)]`.
  - `groupByReason(picks: Pick[], rows = 3): { reason; items }[]`, the top 3 reasons by total score.

- [ ] **Step 1: Write the tests.**
  - The same show in both inputs gives one card with the position.
  - A movie that is only in `recent` is appended.
  - `bannerPick` rotates over day 0–6 among 5 picks.
  - `bannerPick([])` gives `null`.
  - `groupByReason` returns 3 groups in score order.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Run it. Expected: PASS.
- [ ] **Step 4: Screen** (top to bottom, per the spec):
  - The banner: backdrop, "PICKED FOR YOU", reason, ▶ Play / ＋ My list. On empty, show the top trending title with the "Add a few shows" hint.
  - Up next for you: big cards, Resume, a bar.
  - Up to 3 "Because you watched X" rails.
  - Endless Trending, Anime and Popular movies rails.
- [ ] **Step 5:** Check it on the phone against the mockup (`.superpowers/brainstorm/*/content/home-mix.html`). Screenshot it.
- [ ] **Step 6:** Commit: `feat(streaming): home screen`.

### Task 12: Streaming: Search, Title page, My list, Profile

**Files:**
- Create:
  - `stream-client/src/app/(tabs)/search.tsx` (Tracker's chips and endless lists, in a poster grid)
  - `src/app/title/[type]/[id].tsx` (backdrop header; Play S2 E5 or Resume · 32 min in; ＋ My list; overview; seasons picker; episode rows with still, name, check, play icon and position bar; "You may also like")
  - `src/app/(tabs)/list.tsx` (six status tabs: Watching, Waiting, Plan to watch, Completed, Paused, Dropped)
  - `src/app/(tabs)/profile.tsx` (account, sign out, player settings, and Open Zenith Tracker via `zenith://` when `canOpenURL`)
- Modify: `stream-client/app.json` with a `<queries>` entry for the `zenith` scheme (a plugin like Task 6's).

**Interfaces:**
- Consumes: everything from Tasks 5, 7, 10 and 11.

- [ ] **Step 1:** Build the four screens.
- [ ] **Step 2:** Run `npx tsc --noEmit && npm test`. Expected: pass.
- [ ] **Step 3:** Check on the phone:
  - Search keeps loading past 40 titles, and Best match shows reasons.
  - An anime title's "You may also like" is mostly anime.
  - My list status changes show up in Tracker.
  - The Profile link opens Tracker.
- [ ] **Step 4:** Commit: `feat(streaming): search, title page, my list, profile`.

### Task 13: Release check

- [ ] **Step 1:** Deploy the server changes (Tasks 1–4) to Vercel. Salim does this, or it's done with his go-ahead. Run `npm test` first.
- [ ] **Step 2:** Do a release build of both apps with the memory cap. Streaming needs Salim's keystore (`RELEASE.md`). Install both and run through the spec's success scenario. Check logcat for crashes.
- [ ] **Step 3:** Push `feat/streaming` to `origin`, with Salim's go-ahead.
