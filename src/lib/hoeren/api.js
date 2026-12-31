/**
 * «Hören»: asks Apple's free podcast directory (iTunes search and lookup, no account, no key). Sent: only a search word or show numbers.
 * The last answers are kept in db.meta (not in the backup) for a few hours, and they are the fallback when the device is offline.
 * The directory allows about 20 requests a minute: the searches of the topics go one after the other with a short pause.
 */
import { db } from '../db.js';
import { HOEREN_CACHE, LOOKUP, SEARCH, SHOW_ALL, FYYD_PREFIX, allShows, artOf, cacheFresh, groupLookup, plusFyyd, searchEpisodes, serverEpisode, showFrom, sigOf } from './hoeren.js';

const COUNTRY = 'CH';
const PER_SHOW_ASKED = 6;
const PER_SEARCH = 25;
export const DEEP_LIMIT = 100;
const PAUSE_MS = 350;

/** Ask for the newest episodes of these shows (one call). */
export async function lookupShows(ids, fetcher = fetch) {
  if (!ids.length) return {};
  const url = `${LOOKUP}?${new URLSearchParams({ id: ids.join(','), entity: 'podcastEpisode', limit: String(PER_SHOW_ASKED), country: COUNTRY })}`;
  const r = await fetcher(url);
  if (!r.ok) throw new Error(`lookup ${r.status}`);
  return groupLookup((await r.json()).results);
}

/** Episodes for a search word (the filters of the topic are applied later, on the page). */
export async function searchTerm(term, fetcher = fetch, limit = PER_SEARCH) {
  const q = String(term ?? '').trim();
  if (q.length < 2) return [];
  const url = `${SEARCH}?${new URLSearchParams({ term: q, media: 'podcast', entity: 'podcastEpisode', limit: String(limit), country: COUNTRY })}`;
  const r = await fetcher(url);
  if (!r.ok) throw new Error(`search ${r.status}`);
  return searchEpisodes((await r.json()).results);
}

/** The shows to pick from when you add one: [{ id, name, maker }] */
export async function searchShows(term, fetcher = fetch, limit = 8) {
  const q = String(term ?? '').trim();
  if (q.length < 2) return [];
  const url = `${SEARCH}?${new URLSearchParams({ term: q, media: 'podcast', entity: 'podcast', limit: String(limit), country: COUNTRY })}`;
  const r = await fetcher(url);
  if (!r.ok) throw new Error(`search ${r.status}`);
  return ((await r.json()).results ?? []).filter((x) => x.collectionId).map((x) => ({ id: String(x.collectionId), name: String(x.collectionName ?? ''), maker: String(x.artistName ?? ''), art: artOf(x) }));
}

/** One show with all the episodes the directory lists (up to SHOW_ALL, newest first): hoeren.js showFrom. Only the show number goes out. */
export async function showAll(showId, fetcher = fetch) {
  const url = `${LOOKUP}?${new URLSearchParams({ id: String(showId), entity: 'podcastEpisode', limit: String(SHOW_ALL), country: COUNTRY })}`;
  const r = await fetcher(url);
  if (!r.ok) throw new Error(`lookup ${r.status}`);
  return showFrom((await r.json()).results, showId);
}

/**
 * Our own small server (api/lake.js on Vercel) for what the phone cannot ask itself: a podcast's own feed (no CORS there) and fyyd.de.
 * Only a show number or a search word goes out.
 */
export const POD_API = 'https://packgen-three.vercel.app/api/lake';

async function server(params, fetcher) {
  const r = await fetcher(`${POD_API}?${new URLSearchParams(params)}`);
  if (!r.ok) {
    const e = new Error(`server ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return r.json();
}

/** «Ältere Folgen» (Noah 21.12.2026 «Dazu alle Folgen per RSS»): all episodes of an Apple show from its own feed, as page episodes. */
export async function feedAll(showId, name = '', fetcher = fetch) {
  const body = await server({ action: 'feed', id: String(showId) }, fetcher);
  const show = String(body?.name || name);
  return (Array.isArray(body?.eps) ? body.eps : []).map((x) => serverEpisode(x, showId, show)).filter(Boolean);
}

const fyShow = (s) => ({ id: `${FYYD_PREFIX}${s.id}`, name: String(s.name ?? ''), maker: String(s.maker ?? ''), art: /^https:\/\//.test(String(s.art ?? '')) ? String(s.art) : '', url: String(s.url ?? ''), n: Number(s.n) || 0, src: 'fyyd' });

/** fyyd shows for a word (Noah 21.12.2026 «Dazu fyyd (deutsch)»): [{ id: 'fy<n>', name, maker, art, url, src: 'fyyd' }]. */
export async function fyydFind(term, fetcher = fetch) {
  const q = String(term ?? '').trim();
  if (q.length < 2) return [];
  const body = await server({ action: 'fyyd', q }, fetcher);
  return (Array.isArray(body?.shows) ? body.shows : []).filter((s) => s?.id && s?.name).map(fyShow);
}

/** One fyyd show with a page of its episodes: { id, name, maker, art, url, feed: '', eps, next }. */
export async function fyydShow(id, page = 0, fetcher = fetch) {
  const n = String(id).replace(FYYD_PREFIX, '');
  const body = await server({ action: 'fyyd', id: n, page: String(page) }, fetcher);
  const s = fyShow({ ...body, id: n });
  const eps = (Array.isArray(body?.eps) ? body.eps : []).map((x) => serverEpisode(x, s.id, s.name, s.url)).filter(Boolean);
  return { ...s, feed: '', eps, next: Number.isFinite(body?.next) ? body.next : null };
}

/**
 * «Suche über alle Podcasts» (Noah 21.12.2026): shows and episodes for a word, from the whole Apple directory and fyyd.de (fyyd's shows
 * that Apple does not have come after Apple's; when fyyd does not answer, Apple's alone). → { shows, eps }
 */
export async function searchAll(term, fetcher = fetch) {
  const [shows, eps, fy] = await Promise.all([searchShows(term, fetcher, 10), searchTerm(term, fetcher, PER_SEARCH), fyydFind(term, fetcher).catch(() => [])]);
  return { shows: plusFyyd(shows, fy), eps };
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** The episodes of one topic from its search words: de-duplicated, one search after the other. */
async function searchShelf(shelf, fetcher, wait, limit = PER_SEARCH) {
  const eps = [];
  const seen = new Set();
  for (const [i, term] of shelf.terms.entries()) {
    if (i && wait) await pause(wait);
    for (const e of await searchTerm(term, fetcher, limit)) if (!seen.has(e.id)) (seen.add(e.id), eps.push(e));
  }
  return eps;
}

/**
 * The episodes for the topics: from the saved answers while they are fresh and complete, else asked again (per topic: a topic whose search
 * words did not change keeps its answer while fresh; the shows you chose are asked in one call). Returns { cache, stale } with `cache` = { at, byShow, byShelf } and stale true when
 * something could not be asked (offline, limit) and older answers are shown. Throws only when there is nothing to show at all.
 * opts: { force, now, fetcher, wait, shelfIds, onPart }. «Topics one by one» (impeccable 29.12.2026 F1, Noah «1a»): `shelfIds` asks only these topics now (on the phone the two that
 * are open; the others when they are opened; `[]`: none, only the shows), and `onPart(cache)` hears of each answer as it comes, so the page shows a topic as soon as its
 * searches are done instead of waiting for all of them.
 */
export async function episodesFor(st, { force = false, now = Date.now(), fetcher = fetch, wait = PAUSE_MS, shelfIds = null, onPart = null } = {}) {
  const old = (await db.meta.get(HOEREN_CACHE))?.value ?? null;
  const ids = allShows(st);
  // an answer saved before the player existed has no sound address: it is asked again once
  const noSound = (h) => !!h?.eps?.length && !h.eps.some((e) => 'audio' in e);
  const needShows = ids.length && (force || !cacheFresh({ at: old?.showsAt }, now) || !ids.every((id) => old?.byShow?.[id]) || ids.some((id) => noSound(old?.byShow?.[id])));
  const needShelf = (s) => s.terms.length && (force || old?.byShelf?.[s.id]?.sig !== sigOf(s) || !cacheFresh(old.byShelf[s.id], now) || noSound(old.byShelf[s.id]));
  const todoAll = st.shelves.filter(needShelf);
  const todo = shelfIds ? todoAll.filter((s) => shelfIds.includes(s.id)) : todoAll;
  const skipped = todo.length < todoAll.length;
  if (!needShows && !todo.length && old) return { cache: old, stale: false };

  let stale = false;
  let byShow = { ...(old?.byShow ?? {}) };
  let showsAt = old?.showsAt ?? 0;
  const byShelf = {};
  for (const s of st.shelves) if (old?.byShelf?.[s.id]?.sig === sigOf(s)) byShelf[s.id] = old.byShelf[s.id];
  const part = () => onPart?.({ at: old?.at ?? 0, showsAt, byShow, byShelf: { ...byShelf } });
  if (needShows) {
    try {
      byShow = { ...byShow, ...(await lookupShows(ids, fetcher)) };
      showsAt = now;
      part();
    } catch {
      stale = true;
    }
  }
  for (const [i, s] of todo.entries()) {
    try {
      if (i) await pause(wait);
      byShelf[s.id] = { sig: sigOf(s), at: now, eps: await searchShelf(s, fetcher, wait) };
      part();
    } catch {
      stale = true; // the old answer of this topic (if any) stays
    }
  }
  if (stale && !Object.keys(byShelf).length && !Object.keys(byShow).length) {
    if (old) return { cache: old, stale: true };
    throw new Error('no answer');
  }
  // `at` (read by the line on Today) moves only when everything was asked successfully, so a partial answer is asked again soon
  const cache = { at: stale || skipped ? (old?.at ?? 0) : now, showsAt, byShow, byShelf };
  await db.meta.put({ key: HOEREN_CACHE, value: cache });
  return { cache, stale };
}

/**
 * «Andere Vorschläge laden» (Noah 05.12.2026): asks the directory for many more hits of one topic (up to DEEP_LIMIT per search word), so the page can
 * show others after the first ones. The answer replaces the shorter one of this topic (same search words) and is marked `deep`.
 * Returns the new cache. Throws when the directory cannot be reached (the page keeps what it shows).
 */
export async function loadDeeper(shelf, { now = Date.now(), fetcher = fetch, wait = PAUSE_MS } = {}) {
  const old = (await db.meta.get(HOEREN_CACHE))?.value ?? { at: 0, showsAt: 0, byShow: {}, byShelf: {} };
  const eps = await searchShelf(shelf, fetcher, wait, DEEP_LIMIT);
  const cache = { ...old, byShelf: { ...old.byShelf, [shelf.id]: { sig: sigOf(shelf), at: now, eps, deep: true } } };
  await db.meta.put({ key: HOEREN_CACHE, value: cache });
  return cache;
}

/**
 * The line «Heute hören» and the card «Ready for today?» read the saved answer only; at rest they ask again when it is old (and only after Hören was
 * opened once: no saved answer yet means nothing goes out). Returns the new cache, or null when nothing was asked.
 */
export async function refreshSaved(st, now = Date.now()) {
  const cache = (await db.meta.get(HOEREN_CACHE))?.value ?? null;
  if (st.off || !cache?.byShelf || cacheFresh(cache, now)) return null;
  return (await episodesFor(st, { now })).cache;
}
