// "You may also like" that matches the kind of title you're on: an anime
// lists anime, a live-action show lists live action, each with at most a
// couple of the other kind (TMDB's own top picks, when they're that close).

/**
 * @param {boolean} titleIsAnime
 * @param {Array<Array<{tmdbId:number,isAnime?:boolean}>>} lists in priority order: recommendations, similar, discover
 * @param {number} selfId the title's own id, never listed
 * @returns same-kind items in list order, then up to `maxOther` other-kind items from the first list
 */
function matchKind(titleIsAnime, lists, selfId, size = 12, maxOther = 2) {
  const seen = new Set([selfId]);
  const same = [];
  for (const list of lists) {
    for (const item of list) {
      if (same.length >= size) break;
      if (seen.has(item.tmdbId) || !!item.isAnime !== titleIsAnime) continue;
      seen.add(item.tmdbId);
      same.push(item);
    }
  }
  const other = [];
  for (const item of lists[0] || []) {
    if (other.length >= maxOther) break;
    if (seen.has(item.tmdbId) || !!item.isAnime === titleIsAnime) continue;
    seen.add(item.tmdbId);
    other.push(item);
  }
  // Leave room for the closest other-kind picks.
  return [...same.slice(0, size - other.length), ...other];
}

module.exports = { matchKind };
