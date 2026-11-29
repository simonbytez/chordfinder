// The pictures cut from each game's rulebook. The server finds and cuts them
// out while it builds (see src/tutor/server/build.js); the page loads them to
// show the board, cards and tiles, and to put them in the PDF.
import { getArt } from './db';

const cache = new Map();   // game id -> { count, art }

// The figures as { id: data URL }. `count` (how many the game lists) says when to look again.
export async function loadArt(id, count = 0) {
  const hit = cache.get(id);
  if (hit && hit.count === count) return hit.art;
  if (!count) return {};
  try {
    const art = await getArt(id);
    cache.set(id, { count, art });
    return art;
  } catch {
    return hit ? hit.art : {};
  }
}
