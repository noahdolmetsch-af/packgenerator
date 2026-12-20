/**
 * «Video-Vorschläge» on Hören (Noah 20.12.2026 «ja youtube schlüssel»): videos from YouTube for a topic of Hören. The app asks its own
 * server (api/lake.js ?action=youtube), which searches with Noah's key from the Vercel environment; YouTube sees nothing of the person
 * until a video plays. Only the search word goes out.
 *
 * One search costs the free amount of YouTube a lot (100 of 10 000 units a day), so every answer stays a day on this device
 * (db.meta YT_CACHE, not in the backup; at most YT_KEEP words) and is the fallback offline.
 *
 * ytSuggest(term) → { items: [{ id, title, channel, published, thumb, sec }], state }
 * The pictures come through the same server (thumbSrc, «Videos einfacher» Noah 20.12.2026 «1b»), never straight from YouTube.
 *   state: 'ok' | 'stale' (no connection, the last answer) | 'off' (the server has no key yet: the part stays hidden)
 *          | 'quota' (YouTube has answered enough today) | 'offline' (no connection, nothing kept)
 */
import { db } from '../db.js';

export const YT_API = 'https://packgen-three.vercel.app/api/lake';
export const YT_CACHE = 'hoeren.yt.cache';
export const YT_HOURS = 24;
export const YT_KEEP = 20;

const fresh = (hit, now) => hit && now - (hit.at ?? 0) < YT_HOURS * 3600e3;

/** The kept answers without the oldest beyond YT_KEEP. Pure, for the test. */
export function keptWith(cache, term, items, now) {
  const all = { ...(cache ?? {}), [term]: { at: now, items } };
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

export async function ytSuggest(term, { fetcher = (...a) => fetch(...a), now = Date.now() } = {}) {
  const q = String(term ?? '').trim();
  if (q.length < 2) return { items: [], state: 'ok' };
  let cache = null;
  try {
    cache = (await db.meta.get(YT_CACHE))?.value ?? null;
  } catch {
    /* no cache */
  }
  const hit = cache?.[q];
  if (fresh(hit, now)) return { items: hit.items, state: 'ok' };
  let res;
  try {
    res = await fetcher(`${YT_API}?${new URLSearchParams({ action: 'youtube', q })}`, { headers: { Accept: 'application/json' } });
  } catch {
    return hit ? { items: hit.items, state: 'stale' } : { items: [], state: 'offline' };
  }
  if (res.status === 503) return { items: [], state: 'off' };
  if (res.status === 429) return hit ? { items: hit.items, state: 'stale' } : { items: [], state: 'quota' };
  if (!res.ok) return hit ? { items: hit.items, state: 'stale' } : { items: [], state: 'offline' };
  let items = [];
  try {
    const body = await res.json();
    items = Array.isArray(body?.items) ? body.items.filter((x) => x && typeof x.id === 'string' && /^[\w-]{11}$/.test(x.id) && typeof x.title === 'string') : [];
  } catch {
    return hit ? { items: hit.items, state: 'stale' } : { items: [], state: 'offline' };
  }
  db.meta.put({ key: YT_CACHE, value: keptWith(cache, q, items, now) }).catch(() => {});
  return { items, state: 'ok' };
}
