/**
 * «Video-Vorschläge» on Hören (Noah 20.12.2026 «ja youtube schlüssel»): videos from YouTube for a topic of Hören. The app asks its own
 * server (api/lake.js ?action=youtube), which searches with Noah's key from the Vercel environment; YouTube sees nothing of the person
 * until a video plays. Only the search word goes out.
 *
 * One search costs the free amount of YouTube a lot (100 of 10 000 units a day), so every answer stays a day on this device
 * (db.meta YT_CACHE, not in the backup; at most YT_KEEP words) and is the fallback offline.
 *
 * ytSuggest(term) → { items: [{ id, title, channel, published, thumb, sec }], next, state }
 * «Mehr laden» (Noah 21.12.2026 «c»): `next` is YouTube's token for the following page; ytSuggest(term, { page: next }) asks for it. Only the
 * first page stays on the device (a day); the following pages come on a tap, cost a search each (100 of 10 000 units) and at most YT_PAGES
 * of them are asked per word.
 * The pictures come through the same server (thumbSrc, «Videos einfacher» Noah 20.12.2026 «1b»), never straight from YouTube.
 *   state: 'ok' | 'stale' (no connection, the last answer) | 'off' (the server has no key yet: the part stays hidden)
 *          | 'quota' (YouTube has answered enough today) | 'offline' (no connection, nothing kept)
 */
import { db } from '../db.js';

export const YT_API = 'https://packgen-three.vercel.app/api/lake';
export const YT_CACHE = 'hoeren.yt.cache';
export const YT_HOURS = 24;
export const YT_KEEP = 20;
/** At most this many pages per word (one is 12 videos): the free amount of YouTube is for the whole day. Like YT_PAGES in api/_lib/youtube.js. */
export const YT_PAGES = 4;

// an answer kept before «Mehr laden» has no `next` at all: it is asked again once, so the button can come
const fresh = (hit, now) => hit && 'next' in hit && now - (hit.at ?? 0) < YT_HOURS * 3600e3;

/** The kept answers without the oldest beyond YT_KEEP. Pure, for the test. */
export function keptWith(cache, term, items, now, next = '') {
  const all = { ...(cache ?? {}), [term]: { at: now, items, next } };
  const keys = Object.keys(all).sort((a, b) => (all[b].at ?? 0) - (all[a].at ?? 0));
  return Object.fromEntries(keys.slice(0, YT_KEEP).map((k) => [k, all[k]]));
}

/** A suggestion as the stage and «My videos» know a YouTube video (videos.js: ytStage, withVideo; the id like videosOf wants it). */
export const asVideo = (x) => ({ id: `v-y${hash36(x.id)}`, title: String(x.title ?? '').slice(0, 80), video: x.id, list: '' });
/** A short, lower-case and stable sign for a video id (an id of «My videos» is v-[a-z0-9]). */
export function hash36(s) {
  let h = 5381;
  for (const c of String(s)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}
/** The picture of a video, straight from YouTube (Noah 20.12.2026 «1a»: YouTube sees the address when the tab shows pictures); '' for a wrong id. */
export const thumbSrc = (id) => (/^[\w-]{11}$/.test(String(id ?? '')) ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : '');
/** «14:02» or «1:02:03» for a length in seconds; '' when unknown. */
export function lengthText(sec) {
  const s = Math.round(Number(sec) || 0);
  if (s <= 0) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

export async function ytSuggest(term, { page = '', fetcher = (...a) => fetch(...a), now = Date.now() } = {}) {
  const q = String(term ?? '').trim();
  if (q.length < 2) return { items: [], next: '', state: 'ok' };
  const more = /^[\w-]{2,60}$/.test(String(page ?? '')) ? String(page) : '';
  let cache = null;
  try {
    cache = (await db.meta.get(YT_CACHE))?.value ?? null;
  } catch {
    /* no cache */
  }
  // a following page is never kept on the device; without a connection it is simply not there
  const hit = more ? null : cache?.[q];
  if (fresh(hit, now)) return { items: hit.items, next: hit.next ?? '', state: 'ok' };
  const old = hit ? { items: hit.items, next: hit.next ?? '' } : { items: [], next: '' };
  let res;
  try {
    const params = { action: 'youtube', q, ...(more ? { page: more } : {}) };
    res = await fetcher(`${YT_API}?${new URLSearchParams(params)}`, { headers: { Accept: 'application/json' } });
  } catch {
    return hit ? { ...old, state: 'stale' } : { items: [], next: '', state: 'offline' };
  }
  if (res.status === 503) return { items: [], next: '', state: 'off' };
  if (res.status === 429) return hit ? { ...old, state: 'stale' } : { items: [], next: '', state: 'quota' };
  if (!res.ok) return hit ? { ...old, state: 'stale' } : { items: [], next: '', state: 'offline' };
  let items = [];
  let next = '';
  try {
    const body = await res.json();
    items = Array.isArray(body?.items) ? body.items.filter((x) => x && typeof x.id === 'string' && /^[\w-]{11}$/.test(x.id) && typeof x.title === 'string') : [];
    next = /^[\w-]{2,60}$/.test(String(body?.next ?? '')) ? String(body.next) : '';
  } catch {
    return hit ? { ...old, state: 'stale' } : { items: [], next: '', state: 'offline' };
  }
  if (!more) db.meta.put({ key: YT_CACHE, value: keptWith(cache, q, items, now, next) }).catch(() => {});
  return { items, next, state: 'ok' };
}
