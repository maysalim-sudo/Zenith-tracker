# Streaming: Browse every kind of show — design

## Why
Salim's sister watches a lot of Korean shows and likes Zenith Streaming, but can't find
what she wants. Home and Search only offer worldwide lists (Trending, Popular, Airing
today…), which lean American; the one country list is Japanese anime series. Goal: any
kind of show or film — K-dramas, C-dramas, anime (series and films), Turkish, Indian,
Spanish-language… — is a couple of taps away, and someone can make Home theirs.

## Approaches (Salim picked 2)
1. More fixed lists (Korean, Chinese, Turkish rows). Quick, but someone is always left out.
2. **Browse with filters + pin any filter as a Home row.** One server list that takes any
   country, genre, type and order. Fits the customisation depth of Zenith Music.
3. A "languages I watch" setting that tilts every list. Possible later, on top of 2.

## What gets built
**Server** (`server/src/routes/catalog.js` + a pure `server/src/lib/browse.js`):
- `GET /catalog/browse?type=tv|movie&country=KR&genre=18&sort=popular|top|new&page=1`
  → TMDB `/discover/{type}`. `country` is any 2-letter code (optional), `genre` a TMDB
  genre id (optional), `sort` defaults to popular.
- Sort mapping: popular → `popularity.desc`; top → `vote_average.desc` with a minimum
  vote count so obscure 10/10s don't flood it; new → newest air/release date up to
  today, with a small vote floor so empty placeholder entries stay out. No adult titles.
- Same `slim` payload as the other lists, so every grid and row reuses it. Cached like lists.
- Untouched: Salim's uncommitted `package.json` / `package-lock.json` / `vercel.json`.

**Streaming app**:
- Search gets a **Browse** chip. Selected (and nothing typed), it shows:
  - quick picks: K-dramas, Anime, Anime films, C-dramas, Thai, Turkish series, Bollywood,
    Spanish-language — one tap sets the filters;
  - four filter chips that open small pickers: Series/Movies, Country (Anywhere + ~20),
    Genre (TMDB's list for that type), Order (Popular, Top rated, Newest);
  - the endless poster grid, and a **Pin to Home** button.
- Home rows: pinned filters become rows (named like "Korean drama series", or the quick
  pick's name), shown in Home rows settings with the built-in ones — drag to reorder,
  switch to hide, and a remove button with Undo. Up to 12 pinned rows.
- Settings stay valid when read back from older versions (pinned rows default to none).

## Notes / my calls
- TMDB has no "Romance" genre for series (it does for films); Drama and Comedy cover it.
- Country means where it's made (`with_origin_country`), which is what "Korean shows" means.
- Genre and country lists live in the app (TMDB's ids are fixed), in one pure module with tests.

## Not now
Tracker gets the same Browse later. Language-tilting setting (approach 3) later.

## Going live
The phone talks to the deployed server, so Browse only works there once the server is
deployed — that's a publish and needs Salim's yes.
