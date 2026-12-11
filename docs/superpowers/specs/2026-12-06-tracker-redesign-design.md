# Zenith Tracker redesign — design

Date: 2026-12-06 · Status: waiting for Salim's approval · Follows: the Streaming redesign (`2026-12-06-streaming-redesign-design.md`), same approach.

## Why

Same as Streaming: Tracker looks AI-made at first glance, so it earns no trust. Salim wants it to get Zenith Music's depth (the look, the feel, the code underneath and real customisation) so it becomes his everyday app and shows care. Tracker keeps its own job: your notebook of shows, episodes, dates and numbers. It's calmer than Streaming.

## Goals

- Every screen moved onto the family rules in `~/Desktop/zenith-music/DESIGN.md`: Inter, the token scales, glass with Frost/Solid fallback, one accent for actions, poster-tinted title pages, skeletons, written empty states, undo instead of confirmations.
- **Six themes**, all picked by Salim: Zenith (default), Ink, Moss, Sakura, Lamplight and Slate. The theme follows the app icon, like Music and Streaming.
- A grouped, searchable settings page.
- One theme and settings layer in code. Screens use only the tokens and the kit.
- Every existing feature kept, and the web build keeps working.

## Non-goals (this round)

- New haptics or a vibration setting. Tracker's existing vibrations stay as they are.
- The reading section, MAL, and Trakt changes (separate rounds).
- Server changes.
- A shared code package with Streaming (approach B: Tracker gets its own copy).

## Anti-goals

Anything that still looks generated, a cluttered settings page, or a lost feature.

## Approaches

Approach B, chosen by Salim for both apps: Tracker gets its own copy of Streaming's theme layer and kit, adapted to Tracker's libraries. Those differences are:
- Expo 57 / React Native 0.86
- Gesture Handler 2.32 (builder API, not the hook API)
- Ionicons instead of Lucide
- a web build

Approach A (one shared package) was declined.

## Themes

| Slot | Zenith | Ink | Moss | Sakura | Lamplight | Slate |
|---|---|---|---|---|---|---|
| accent | #4FD1C5 | #8FA8FF | #7ED492 | #FF8FB8 | #F6C46B | #A9C2D9 |
| on-accent | #00201D | #0A1640 | #06260F | #3A0A1E | #2B1C00 | #0F1E2C |
| page | #07090A | #070912 | #070A08 | #0C0709 | #0B0906 | #080A0C |
| surface-1 | #0E1314 | #0D1120 | #0D130F | #170E12 | #15110B | #0F1215 |
| surface-2 | #151C1D | #141A2E | #141C17 | #21141A | #1E1810 | #171B1F |
| surface-3 | #1F2829 | #1E2640 | #1E2922 | #2D1C24 | #2A2218 | #21262C |

The builder derives surface-4, glow and glass base by the same steps as Zenith. Every accent passes 4.5:1 on its page.

**Launcher icons:**
- the Tracker logo (the Z with the **dot** sign) in each theme's colours
- six activity-aliases
- the icon switches when the app goes to the background
- the in-app picker draws the marks with SVG

## Settings ("make yourself at home")

- **Look:**
  - Theme: six swatches
  - Glass style: Glass / Frost / Solid
  - Poster colour on title pages: on/off
  - Reduce motion: System / On / Off
- **Up Next:**
  - Shows or Movies first (today's `upNextKind`)
  - Sort, with today's six orders
  - Include specials (existing)
- **Library:** default sort
- **Account** (all existing):
  - account, or Sign in / Create account
  - Trakt connect, sync and disconnect
  - Open Zenith Streaming
  - Sign out
- **Privacy** (existing): ad privacy choices and the privacy policy

## Screens

These move onto the tokens and kit:
- Up Next
- Upcoming
- Library
- Profile (with its stats)
- Settings
- Search
- Sort
- Title (poster colour)
- Season
- Episode
- Status
- Trakt
- Sign-in

Also:
- The tab bar becomes the floating glass bar with the sliding pill.
- Toasts become the undo bar.
- "Are you sure?" on removals becomes undo, where the server allows.

**Sign-in:** Sign in / Create account, already there. Its wording no longer treats Tracker as the main app (decided 2026-12-06: an account can be created from any Zenith app).

## Keeps

Everything Tracker does today:
- guest mode and moving a guest library into an account
- Up Next, check-off, Undo
- Upcoming calendar
- Library statuses
- stats
- search, Best match and sort
- seasons and episodes
- Trakt
- Watch in Streaming
- ads and consent
- offline banner
- the web build

## Left to the builder

- how the kit adapts to Gesture Handler 2 and Ionicons
- which Tracker components are replaced by kit parts and which are restyled
- file layout under `src/`

## Done means

- A web check and an Android build on the emulator, with all six themes and every screen working.
- Nothing from "Keeps" lost.
- The no-raw-values test passing.
