# Zenith Streaming, and better discovery in Zenith Tracker

## Why

Zenith Tracker is the tracker Salim uses almost every day. The tracking works.
What's missing:

- **Watching.** You track in Zenith, then play somewhere else.
- **Discovery.**
  - Trending stops after 10–12 titles.
  - The only recommendations are TMDB's list for a single title.
  - That list mixes kinds: an anime page shows mostly live-action shows.

The answer is a second app, **Zenith Streaming**. It should feel like a
streaming app, not a tracker, and it shares Zenith's server and accounts. Both
apps stay in sync:

- watching an episode in Streaming checks it off in Tracker
- both apps know where you stopped, for example "32 min in"

Success:

- Open Zenith Streaming, tap **Resume** on Daredevil S2 E5, and it picks up at
  32 minutes in Zenith's own player.
- When the episode ends, Tracker's Up Next has moved on, and Stats and Trakt
  have the watch.
- Scrolling Trending never runs dry.
- Best match shows picks based on what you actually watch.

## Scope of this round

**Server (`server/`)**
1. Saved positions: where you stopped in each episode or movie.
2. Personal picks (`/catalog/for-you`), with a "Because you watched…" reason.
3. "You may also like" that matches the kind of title (anime stays anime).
4. IMDb ids in title details (some streaming servers need them).

**Zenith Tracker (`zenith-client/`)**
5. Endless lists. The chips become **Best match · Trending · TV Shows ·
   Movies**, and each loads about 15 at a time as you scroll.
6. Positions shown where you stopped: "S2 E5 · 32 min in" with a thin bar.
7. A **Watch** button that opens Zenith Streaming on that episode. It shows only
   when Streaming is installed.

**Zenith Streaming (`stream-client/`, new)**
8. A new Expo SDK 58 app with its own name, logo and streaming design, signed in
   with a Zenith account.
9. Its own player (inspired by Lwedflix's), with resume, automatic check-off and Next episode.

**Later:** downloads in Streaming; reading manga and manhwa (its own design).
**Not coming:** watch together.

## Distribution (decided by Salim)

Zenith Tracker is leaving Google Play. Both apps will be published outside it,
on Uptodown, which accepts developer uploads and updates installed apps.
Unpublishing from the Play Console is Salim's step, outside this build. AdMob
already refused Zenith, so:

- **Zenith Streaming has no ads, ever.** That covers the player, the screens
  and every build.
- **Zenith Tracker's ad code stays as it is**, dormant and untouched this round.
  Removing it is a later cleanup if Salim wants it.

## Anti-goals

- Nothing Zenith Tracker has today is removed or simplified. That includes swipe
  to mark watched, Undo, Trakt sync, guest mode, stats and the offline banner.
- A play never double-counts. Automatic check-off uses the same server progress
  action as a swipe, so history, stats and Trakt see exactly one watch.
- Zenith Tracker doesn't become a streaming app. Its only link to watching is
  the Watch button and the "32 min in" positions.

## Approaches considered

1. **Zenith opens Lwedflix.** Little code, but Lwedflix has its own accounts
   (Supabase) and lives in a friend's repository: two sign-ins and someone
   else's project.
2. **The player inside Zenith Tracker, with two builds.** One codebase. But a
   streaming feel needs different navigation and screens, so every screen would
   branch on the build, and the tracker would need an SDK upgrade.
3. **A new app in the Zenith repository** (chosen by Salim). It has its own
   design and shares the server and accounts. The tracker stays a tracker and
   doesn't need the SDK upgrade, and the player code lives in one place in this
   repository.

## Design

### Repository layout

```
server/            existing API (Vercel, MongoDB) — gains positions, for-you, anime matching, imdbId
zenith-client/     Zenith Tracker (Expo SDK 57, unchanged stack)
stream-client/     Zenith Streaming (new, Expo SDK 58)
```

The streaming app copies what it needs from `zenith-client`:

- the API client `src/lib/api.ts`
- the types `src/lib/types.ts`
- the session store
- the catalog and library hooks

The two apps run different SDK versions, so a shared folder would fight both
bundlers. A copy is simpler (Claude's call). Each copied file gets a one-line
header naming its source.

### Server

**Positions.** A new `Position` model:

```
{ userId, tmdbId, mediaType, season|null, episode|null, seconds, duration, updatedAt }
```

It has a unique index on (userId, tmdbId, mediaType, season, episode). Routes
(signed in only):

| Route | Does |
| --- | --- |
| `PUT /positions` | Upserts one position. A position at 90 % or more of `duration` is deleted instead, since it's finished. |
| `GET /positions?tmdbId=&mediaType=` | All positions for one title (episode rows, title page). |
| `GET /positions/recent?limit=20` | The latest positions across titles, newest first (Up next cards, resume). |
| `DELETE /positions/:id` | Removes one position. |

Positions under 30 s are not saved, so opening an episode by mistake doesn't
create "0 min in".

**IMDb ids.** `/catalog/tv/:id` and `/catalog/movie/:id` add `imdbId`, from TMDB
`external_ids`.

**For you.** `POST /catalog/for-you?page=N` takes this body:

```
{ seeds: [{ tmdbId, mediaType, weight, name }], exclude: [{ tmdbId, mediaType }] }
```

The body carries the seeds, so the tracker's guest mode works too.

- **Seeds**, built by the client from the library: titles that are watching,
  completed, or rated 7 or higher. Weight:
  - rating 9–10: 3
  - rating 7–8: 2
  - otherwise: 1
  - plus 1 if watched in the last 30 days
- **Exclude:** everything in the library, dropped titles included.

The server:

1. takes up to 20 seeds, highest weight first
2. fetches each seed's TMDB recommendations, page 1, cached
3. scores each candidate:
   - adds up the weights of the seeds that recommend it
   - multiplies by 1 + 0.25 × the number of the user's top 5 genres it shares
   - drops candidates with fewer than 50 votes
4. returns 20 picks per page, sorted by score

Each pick carries `reason: { tmdbId, mediaType, name }`, which is the
highest-weight seed that recommended it.

With no seeds, the response is `{ empty: true }`, and the client shows Trending
with "Add a few shows to get picks for you".

**"You may also like" by kind.** On `/catalog/tv/:id`, when the title is anime:

- anime recommendations come first
- at most 2 recommendations that aren't anime, taken from TMDB's own order
- if there are fewer than 12 anime, top up from `/tv/:id/similar`, then from
  discover (the title's genres plus animation, Japanese origin, by popularity)
- never the title itself, never duplicates

When the title isn't anime: at most 2 anime in the list, by the same rule.
Movies are unchanged.

### Zenith Tracker

- **Endless lists.** `useCatalogList` switches to `useInfiniteQuery`, like
  `useSearch`. The server's lists already accept `page`.
- **Search chips before typing:**

  | Chip | Shows | Source |
  | --- | --- | --- |
  | Best match | personal picks, each with its reason | for-you |
  | Trending | all trending titles | `trending` |
  | TV Shows | trending TV | `trending-tv` |
  | Movies | trending movies | `trending-movies` |

  The next page loads within about 5 rows of the end.
- **Search chips after typing:** Best match and Trending both mean all kinds,
  ranked by relevance. TV Shows and Movies filter the results.
- **Positions**, when signed in:
  - an Up Next card whose next episode has a position shows "S2 E5 · 32 min in"
    with a thin progress bar
  - the episode sheet and the movie page show it too
- **Watch button.** On Up Next cards, the episode sheet and the movie page, it
  opens `zenithstreaming://play/tv/{id}?season={s}&episode={e}` (or
  `play/movie/{id}`).
  - It is shown only when `Linking.canOpenURL` says Streaming is installed.
  - The manifest's `<queries>` declares the scheme, so Android allows the check.

### Zenith Streaming

**Identity.**

- Name: "Zenith Streaming".
- Package `com.salimmay.zenith.streaming`, URL scheme `zenithstreaming`.
- A new logo in the Zenith family, varied so it can't be confused with the
  tracker. Exact artwork is left to the builder and Salim's taste.
- Signed with its own release key.
- Android only this round: ad blocking and the brightness and volume module
  exist only on Android.

**Look.** A dark streaming look, near-black (#07090A), with Zenith teal
(#4FD1C5) as the accent.

- Posters and backdrops lead.
- White Play buttons.
- Bold, condensed titles.

The home screen is the "A + B mix" Salim chose from the mockups.

**Tabs.** Home · Search · My list · Profile. Signing in with a Zenith account is
required before any tab. There is no guest mode: syncing is the point of this
app.

**Home (A + B mix), top to bottom:**

1. **Banner.**
   - The top for-you pick, full-bleed backdrop, labelled "PICKED FOR YOU", with
     its reason ("Because you watched Dark") and **▶ Play** / **＋ My list**.
   - It changes daily: the pick index is the day number mod the first 5 picks.
2. **Up next for you.** Big landscape cards with a Resume button and a progress
   bar. The list merges:
   - `GET /library/up-next` (watching)
   - `GET /positions/recent` (partly watched, movies included)

   A title appears once and shows its position when one exists.
3. **Because you watched X.** Up to 3 rows, one per top seed: picks grouped by
   their reason.
4. **Trending**, **Anime**, **Popular movies.** Endless horizontal rails.

**Search.** The same chips and endless lists as the tracker, in a poster grid.

**Title page.**

- Backdrop header with the title, year, rating and genres.
- **▶ Play S2 E5** or **▶ Resume · 32 min in** (for movies: Play / Resume),
  plus **＋ My list**.
- Overview.
- Seasons picker, with episode rows: still, name, watched check, play icon,
  position bar.
- "You may also like", by kind.

**My list.** The Zenith library with status tabs, all six of the tracker's
statuses, so nothing is dropped:

- Watching
- Waiting (caught up, new episodes still to air)
- Plan to watch
- Completed
- Paused
- Dropped

Adding and changing status use the same library API as the tracker.

**Profile.**

- Account (sign out).
- Player settings: the player's own switches.
- A link to open Zenith Tracker if it's installed.

**Player: Zenith's own code, inspired by Lwedflix (decided by Salim).**
Lwedflix stays a separate project. Zenith Streaming doesn't copy it, build from
it or sync with it. Nothing from Lwedflix is committed into Zenith's public MIT
repository.

- **Code Salim wrote in Lwedflix's phone app may be reused as a starting
  point**, since it's his:
  - the player screen, settings panel, gesture layer and seek bar
  - the gesture maths and the brightness/volume calls
  - the server list (`providers.ts`)
  - the react-native-webview patch and its config plugin

  It is re-homed under `stream-client/src/player/` and adapted to Zenith.
- **The parts built from his friend's desktop files are written fresh**, from
  the behaviour below, without opening or copying `electron/preload.js`,
  `electron/playerProtocol.js` or `electron/adblock.js`:
  - the in-frame script that finds and drives the video
  - the message protocol between the frame and the app
  - the ad-block list

  Lwedflix's `scripts/build-bridge.mjs` and `bridge.generated.ts` aren't used.
  Zenith has no sync script.

**The in-frame script (`stream-client/src/player/frame.js`, new).** It is
injected into every frame of the player's WebView at document start. It must:

1. **Find the stream.**
   - Watch for `<video>` elements in this frame, including ones created later
     (a capturing listener for media events on the document).
   - Ignore videos shorter than 2 minutes (ads and previews) and YouTube
     embeds (trailers).
2. **Report state** to the app at least every second while playing, and on
   every play, pause, seek, rate or track change:
   - current time, duration, paused, rate, volume, muted
   - text tracks (label, language, which is showing)
   - `gone` when the video is removed
3. **Accept commands:**

   | Command | Argument |
   | --- | --- |
   | play, pause, toggle | none |
   | seek | absolute seconds |
   | seekBy | relative seconds |
   | setRate | number |
   | setVolume | number |
   | setMuted | boolean |
   | setTrack | index, or −1 for off |
   | report | none |
   | clean (hide the server's own controls) | on or off |

   Every command and argument is checked against this list and bounded before
   it is used. Anything else is ignored. The app checks state messages the same
   way: plain, bounded values only.
4. **Clean the frame.**
   - With the server's controls off, hide everything in the frame except the
     stream's `<video>` (or the `<iframe>` leading to it), and make that fill
     the frame.
   - Ask the parent frame to do the same for this `<iframe>`, up to the top.
   - Do it with CSS and attributes only, so turning the switch back on restores
     the server's player exactly.
   - Re-apply when the page re-renders.
5. **Autoplay on request.** When the app asks for it (Next episode), play the
   video once it appears. If there's no video yet, tap the middle of the
   frame, the server's play button. Stop as soon as the video plays.
6. **Report a server's "can't play this" message**, so the app switches to
   another server automatically.

The wrapper page that hosts the server's iframe relays these messages to the
React Native side. It is Zenith's own `wrapper.html`, adapted from Salim's.

**The ad-block list (`stream-client/src/player/blocklist.ts`, new).** Zenith's
own list of ad, popunder and tracker domains. It is built from:

- public blocklists (EasyList and similar, attributed in the file)
- what Zenith's servers are seen to load during testing

Stream hosts are never listed, because blocking one makes a server look broken.
A blocked domain covers its subdomains. The patched WebView and the config
plugin read this list.

Brightness and volume come from a small Expo module, `modules/zenith-player`,
with the five functions the player needs: `getBrightness`, `setBrightness`,
`resetBrightness`, `getVolume` and `setVolume`.

Left out: watch parties, every Lwedflix account call (history, presence, resume
sync) and downloads (later).

Every player control stays: servers, subtitles, speed, the More tab switches,
the lock, the gestures and the Next episode card.

**Playback rules.**

- **Opening.** A `play/[type]/[id]` screen (season and episode as params; the
  deep link lands here) opens fullscreen in landscape. It seeks to the saved
  position if there is one.
- **Saving.** The position is saved with `PUT /positions` every 10 s and on
  pause or leave.
- **At 90 % of the duration, the first time:**
  - **The next episode** (exactly the one after current progress): checked off
    with the library progress action `{ type: 'set', season, episode }`, with an
    Undo toast that sets progress back.
  - **Jumping ahead:** a prompt asks "Mark everything up to S3 E1 as watched?"
    Nothing is marked without a tap.
  - **Earlier episodes:** progress never moves back.
  - **Movies:** the mark-watched action, with Undo.
  - **Titles not in Watching** (untracked, plan to watch, paused or dropped)
    become Watching only at the moment something is checked off: either the
    automatic check-off, or a "yes" to the jump-ahead prompt. Untracked titles
    are added first.
    - Before that, only the position is saved, so sampling an episode doesn't
      touch the library.
    - Declining the prompt leaves the library exactly as it was. The client
      skips the progress call entirely, because the server's `set` would also
      change the status.
    - Undo restores the previous status and progress, and removes the title if
      it wasn't tracked.
- **Next episode.** Near the end, Next episode opens the following episode in
  the same screen, crossing into the next season.

## Left to the builder

- Logo and splash artwork for Zenith Streaming.
- Exact spacing, type sizes and animation, following the mockup and Zenith's
  PressableScale and haptics conventions.
- Caching durations for for-you, recommendations and positions.
- Tests to add:
  - for-you scoring
  - the anime-match filter
  - the 90 % check-off rules
  - the positions upsert and delete-at-90 %
  - the merged Up next list

## Builder's calls (Claude's, open to change)

- `stream-client` copies the API client and data hooks from `zenith-client`
  instead of sharing a folder, because the two apps run different SDKs.
- Streaming has no guest mode.
- Positions under 30 s aren't saved, and finished ones (90 % or more) are
  deleted.
- The banner rotates daily among the top 5 picks.
- After typing a search, Trending behaves like Best match.
- **Signing.** Zenith Streaming's release build reads its keystore from
  `ZENITH_STREAMING_*` properties in `~/.gradle/gradle.properties`, the same
  pattern as the tracker's `withReleaseSigning`. Salim creates the keystore
  himself; the plan gives him the `keytool` command, so the builder never
  chooses or holds the password.
- **Tracker's release is out of scope.** Moving Zenith Tracker to Uptodown
  (which key, the version bump, telling users) is Salim's step. Keep in mind:
  if Play App Signing was on, an Uptodown build can't install over the Play
  version, so users need one reinstall.
- Zenith Streaming is Android only this round. Ad blocking and the brightness
  and volume module exist only on Android.
