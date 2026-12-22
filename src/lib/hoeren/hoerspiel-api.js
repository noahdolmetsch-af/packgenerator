/**
 * «Hörbücher» › radio plays and children's stories (Noah 21.12.2026, package E): asks Apple's free podcast directory (the one of the Podcasts
 * tab; no account, no key) for episodes by search words, one search after the other with a short pause (the directory allows about 20 a
 * minute). Only the search words go out. The answer without a typed word is kept on this device for a few hours (db.meta PLAYS_CACHE, not in
 * the backup), so the list opens at once and also without connection.
 */
import { db } from '../db.js';
import { SEARCH, CACHE_HOURS } from './hoeren.js';
import { podcastTerms, playFrom, keepPlays, playsKey } from './quellen.js';

export const PLAYS_CACHE = 'hoeren.plays';
const COUNTRY = 'CH';
const LIMIT = 200; // the most the directory gives for one search
const PAUSE_MS = 350;
const KEEP_MAX = 400; // episodes kept per list on the device

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** The address of one search for episodes. */
export const playsUrl = (term) => `${SEARCH}?${new URLSearchParams({ term, media: 'podcast', entity: 'podcastEpisode', limit: String(LIMIT), country: COUNTRY })}`;

/** Ask for one search word; throws when the directory does not answer. */
async function askTerm(term, fetcher) {
  const r = await fetcher(playsUrl(term));
  if (!r.ok) throw new Error(`search ${r.status}`);
  return ((await r.json()).results ?? []).filter((x) => x?.wrapperType === 'podcastEpisode' || x?.kind === 'podcast-episode').map(playFrom).filter(Boolean);
}

/**
 * The episodes for the filters (f.src 'hoerspiel' or 'kinder', f.art, f.q): { eps, stale }. From the saved answer while it is fresh, else asked;
 * when asking fails the older answer is shown (stale true), and only without any answer it throws. opts: { force, now, fetcher, wait }.
 */
export async function playsFor(f, { force = false, now = Date.now(), fetcher = (...a) => fetch(...a), wait = PAUSE_MS } = {}) {
  const key = playsKey(f);
  const cacheable = !String(f.q ?? '').trim();
  let all = {};
  if (cacheable) {
    try {
      all = (await db.meta.get(PLAYS_CACHE))?.value ?? {};
    } catch {
      /* no cache */
    }
    const c = all[key];
    if (!force && c?.at && now - c.at < CACHE_HOURS * 3600e3) return { eps: c.eps, stale: false };
  }
  try {
    const found = [];
    for (const [i, term] of podcastTerms(f).entries()) {
      if (i) await pause(wait);
      found.push(...(await askTerm(term, fetcher)));
    }
    const eps = keepPlays(found, f);
    if (cacheable) db.meta.put({ key: PLAYS_CACHE, value: { ...all, [key]: { at: now, eps: eps.slice(0, KEEP_MAX) } } }).catch(() => {});
    return { eps, stale: false };
  } catch (e) {
    const c = all[key];
    if (c?.eps) return { eps: c.eps, stale: true };
    throw e;
  }
}
