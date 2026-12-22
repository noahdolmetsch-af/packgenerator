/**
 * «Videos» on Hören: asks Apple's free podcast directory for episodes that are videos (no account, no key; only the search word goes out).
 * The answers for the topics are kept for a few hours on this device (db.meta VIDEOS_CACHE, not in the backup), and they are the fallback offline.
 */
import { db } from '../db.js';
import { SEARCH } from './hoeren.js';
import { VIDEOS_CACHE, CACHE_HOURS, PER_TOPIC, videoEpisodesFrom, videoTopics } from './videos.js';

const COUNTRY = 'CH';
const PAUSE_MS = 350;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Video episodes for a search word (the directory has no filter for videos: ask for more and keep the videos). */
export async function findVideoEpisodes(term, n = 20) {
  const q = String(term ?? '').trim();
  if (q.length < 2) return [];
  const url = `${SEARCH}?${new URLSearchParams({ term: q, media: 'podcast', entity: 'podcastEpisode', limit: '200', country: COUNTRY })}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`search ${r.status}`);
  return videoEpisodesFrom((await r.json()).results, n);
}

/** Video episodes for the topics of Hören: { byTopic: { id: [episode] }, stale }. Throws only when nothing is there at all. */
export async function topicVideos(st, { force = false, wait = PAUSE_MS } = {}) {
  const topics = videoTopics(st);
  const sig = `v2|${topics.map((x) => `${x.id}:${x.term}`).join('|')}`;
  let cache = null;
  try {
    cache = (await db.meta.get(VIDEOS_CACHE))?.value ?? null;
  } catch {
    /* no cache */
  }
  if (!force && cache?.sig === sig && Date.now() - (cache.at ?? 0) < CACHE_HOURS * 3600e3) return { byTopic: cache.byTopic, stale: false };
  try {
    const byTopic = {};
    for (const [i, x] of topics.entries()) {
      if (i) await pause(wait);
      byTopic[x.id] = await findVideoEpisodes(x.term, PER_TOPIC);
    }
    db.meta.put({ key: VIDEOS_CACHE, value: { at: Date.now(), sig, byTopic } }).catch(() => {});
    return { byTopic, stale: false };
  } catch (e) {
    if (cache?.byTopic) return { byTopic: cache.byTopic, stale: true };
    throw e;
  }
}
