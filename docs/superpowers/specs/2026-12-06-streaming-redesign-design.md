# Zenith Streaming redesign — design

Date: 2026-12-06 · Status: waiting for Salim's approval · Next: Zenith Tracker gets its own design after this ships.

## Why

Zenith Music looks like a team cared about it. Zenith Streaming (and Tracker) look AI-made at first glance, so a new user has no reason to trust them. Salim wants Streaming to get the same depth Music got: the look, the feel under the finger, the code underneath, and real customisation, so that it becomes an app he uses every day and makes his own, and anyone opening it can see the work.

Streaming keeps its own job (watching). It shares Music's taste, not its features.

## Goals

- Every screen rethought to the family rules in `~/Desktop/zenith-music/DESIGN.md`: Inter, the token scales (type, spacing, radius, motion), glass with a Frost/Solid fallback, one accent for actions, poster-tinted title pages, empty/loading/error states, undo instead of confirmations.
- Three themes of Streaming's own, picked through the app icon, like Music.
- A settings page you can make yourself at home in (list below), grouped and searchable.
- Code organised so the look lives in one place: theme tokens, a small control kit, and screens that only use those.
- Every existing feature kept (see "Keeps").

## Non-goals (this round)

- **Player gestures.** Double-tap and swipe controls don't work today. Fixing them is a later round, once we know how much control the player gives us. Leave the code as it is; don't add features on top of it.
- **Vibration.** No haptics work this round, for gestures or elsewhere. No vibration setting yet.
- Music-only features (equaliser, lyrics, AutoMix).
- A shared code package with Tracker. Tracker gets its own copy later (approach B).
- Server changes, except anything a setting strictly needs (none expected).

## Anti-goals

- Anything that still looks generated: default system font, stray sizes, generic grey cards, emoji or "✨" copy, toasts, spinners where a skeleton fits.
- A cluttered settings page. Every option must earn its place.
- Losing a feature or a detail while restyling.

## Approaches considered

- **A. One shared kit for Tracker and Streaming.** Keeps both apps identical forever; slowest start.
- **B. Each app restyled on its own, Streaming first (chosen by Salim).** Each app is shaped for its own job and Streaming changes sooner. Cost: Tracker repeats some of the work later, and the two can drift. We accept that drift. `DESIGN.md` is the shared source of truth.

## Themes

The theme follows the launcher icon (alias per theme), same pattern as Music. The new look applies at once, and the home-screen icon changes when you leave the app, so the app never closes itself. That is the fix Music needed in `be20e7f`.

| Slot | Zenith (default) | Velvet | Noir |
|---|---|---|---|
| accent | #4FD1C5 | #FF5C6C | #F2F2F2 |
| on-accent | #00201D | #2A0006 | #000000 |
| page | #07090A | #0B0708 | #000000 |
| surface-1 | #0E1314 | #160D0F | #0C0C0C |
| surface-2 | #151C1D | #201316 | #161616 |
| surface-3 / 4 | from DESIGN.md | derived, same steps | derived, same steps |
| glow | #2FB7AA | #C2283A | #777777 |

The builder derives surface-3/4 and glass-base for Velvet and Noir by the same steps as the DESIGN.md table. Every accent must pass 4.5:1 on its page.

## Settings ("make yourself at home")

Grouped list with search across every row.

- **Look:** Theme (Zenith / Velvet / Noir). Glass style (Glass / Frost / Solid). Poster colour on title pages (on/off). Reduce motion (on/off, also follows the system).
- **Home:** Choose which rows show (Continue watching, Trending, New, My List, Movies, Series, Anime) and drag them into your order. Hero: Continue card / random pick / hidden.
- **Player:** Skip length (5 / 10 / 30 s). Autoplay next episode with a countdown you can cancel. Subtitles: preferred language, size, background. Resume: continue where you stopped, or ask. The existing Gestures switch stays as it is.
- **My List:** default sort.
- **Account:** existing profile, Open Zenith Tracker, Sign out.

Removing something from My List shows an undo bar instead of a confirmation.

## Screens

Every screen moves onto the tokens and kit, with skeletons shaped like the final content and a written empty/error state:

- **Home:** hero, rails, Continue watching, built from the Home settings.
- **Search:** pill search field, results grid, recent searches.
- **My List:** status groups and sort, undo on remove.
- **Title page:** colour from the poster (4.5:1 check), cover-blend when moving between titles, seasons and episodes.
- **Player screen:** restyled chrome, panels and sheets on the kit. Gesture logic untouched.
- **Profile / Settings:** the page above.
- **Sign-in:** the family wordmark and logo, with the Streaming play-mark sign.
- **Tab bar:** a floating glass bar with the sliding selection pill.

## Keeps

Everything Streaming does today: sign-in, catalogue and search, My List and statuses, Up Next and positions syncing with Tracker, the "Watch in Streaming" deep links, the player with its servers, the ad blocking, picture-in-picture/fullscreen behaviour, and Open Zenith Tracker.

## Left to the builder

Component APIs, file layout under `src/`, how theme state is stored (persisted, like `playerSettings`), how surface steps are derived, which subtitle options the player can actually honour (anything it can't honour is dropped, not faked), Inter loading via `expo-font`.

## Done means

A build on the emulator where all three themes, every settings row and every screen above work, nothing from "Keeps" is lost, and no screen uses a raw size, colour or duration outside the theme file.
