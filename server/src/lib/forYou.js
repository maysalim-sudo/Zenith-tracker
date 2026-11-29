// Personal picks ("Best match"): titles recommended by the shows and movies
// you watch, scored by how many of them point at it and how heavily, with a
// boost for your favourite genres. Pure, so tests run it.

const MAX_SEEDS = 20;
const MIN_VOTES = 50;
const GENRE_BOOST = 0.25;
const TOP_GENRES = 5;

const keyOf = (mediaType, id) => `${mediaType}:${id}`;

/** The heaviest seeds first, at most 20. */
function topSeeds(seeds) {
  return [...seeds].sort((a, b) => b.weight - a.weight).slice(0, MAX_SEEDS);
}

/** The 5 genres that come up most across the seeds' recommendations, each counted by its seed's weight. */
function topGenres(seeds, recs) {
  const count = new Map();
  for (const s of topSeeds(seeds)) {
    for (const item of recs.get(keyOf(s.mediaType, s.tmdbId)) || []) {
      for (const g of item.genre_ids || []) count.set(g, (count.get(g) || 0) + s.weight);
    }
  }
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_GENRES)
    .map(([g]) => g);
}

/**
 * @param seeds [{ tmdbId, mediaType, weight, name }]
 * @param recs Map "<mediaType>:<tmdbId>" of a seed -> its TMDB recommendation results
 * @param exclude Set of "<mediaType>:<tmdbId>" already in the library
 * @param genres the user's top genre ids
 * @returns [{ item, mediaType, score, reason: { tmdbId, mediaType, name } }], best first
 */
function scorePicks(seeds, recs, exclude, genres) {
  const used = topSeeds(seeds);
  const seedKeys = new Set(seeds.map((s) => keyOf(s.mediaType, s.tmdbId)));
  const top = new Set(genres);
  const byKey = new Map();
  for (const s of used) {
    for (const item of recs.get(keyOf(s.mediaType, s.tmdbId)) || []) {
      const mediaType = item.media_type || s.mediaType;
      const key = keyOf(mediaType, item.id);
      if (exclude.has(key) || seedKeys.has(key) || (item.vote_count || 0) < MIN_VOTES) continue;
      const entry = byKey.get(key) || { item, mediaType, weight: 0, reasonSeed: s };
      entry.weight += s.weight;
      if (s.weight > entry.reasonSeed.weight) entry.reasonSeed = s;
      byKey.set(key, entry);
    }
  }
  return [...byKey.values()]
    .map(({ item, mediaType, weight, reasonSeed }) => {
      const shared = (item.genre_ids || []).filter((g) => top.has(g)).length;
      return {
        item,
        mediaType,
        score: weight * (1 + GENRE_BOOST * shared),
        reason: { tmdbId: reasonSeed.tmdbId, mediaType: reasonSeed.mediaType, name: reasonSeed.name },
      };
    })
    .sort((a, b) => b.score - a.score || (b.item.popularity || 0) - (a.item.popularity || 0));
}

module.exports = { scorePicks, topGenres, topSeeds, keyOf };
