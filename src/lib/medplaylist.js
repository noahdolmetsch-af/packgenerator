/**
 * «Playlist» on the meditation page (Noah 30.11.2026 «1a 2a 3a 4a 5b», docs/decisions/meditation-playlist.md):
 * the rules, pure and tested (tests/medplaylist.test.js).
 *   lists: the user's own YouTube playlists (or single videos) with a name; only the ids are kept, never a whole
 *          address, and nothing is preset: a link is the user's own, so it lives only on this device
 *   player: the «youtube-nocookie» embed, loaded only after a tap (YouTube hears of the visit only then)
 *   «Maybe today»: one calm sentence from the time of day, today's session and today's battery or mood (a suggestion,
 *          never a must; «Not today» hides it for the day, «Turn off» for good)
 * Days are calendar days (YYYY-MM-DD, Europe/Zurich on the device).
 */
import { lowToday } from './wohl.js';

export const PLAYLISTS_KEY = 'flow.medPlaylists';
export const SUGGEST_KEY = 'flow.medSuggest';
/** The kind a session with a playlist gets (flowmed.js ARTS: «Guided»). */
export const GUIDED_ART = 'guided';
/** The short session the suggestions offer. */
export const SUGGEST_MIN = 10;

const ID = /^[A-Za-z0-9_-]{6,64}$/;
const HOST = /^(www\.|m\.|music\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i;
const idOf = (s) => (typeof s === 'string' && ID.test(s) ? s : null);

/**
 * What an address points to: { list, video } (at least one), or null when it is no YouTube address.
 * Taken from a playlist address, a video inside a playlist, a short link or an embed address.
 * Auto-made mixes («RD…») cannot be embedded and are left out; a video address with such a mix stays a video.
 */
export function parseYoutube(input) {
  const raw = String(input ?? '').trim();
  if (!raw) return null;
  let u;
  try {
    u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol) || !HOST.test(u.hostname)) return null;
  const host = u.hostname.replace(/^(www|m|music)\./i, '').toLowerCase();
  let list = idOf(u.searchParams.get('list'));
  if (list && /^RD/.test(list)) list = null;
  let video = null;
  if (host === 'youtu.be') video = idOf(u.pathname.split('/')[1]);
  else if (u.pathname === '/watch') video = idOf(u.searchParams.get('v'));
  else if (u.pathname.startsWith('/embed/')) {
    const seg = u.pathname.split('/')[2];
    video = seg === 'videoseries' ? null : idOf(seg);
  }
  if (!list && !video) return null;
  return { list, video: list && !video ? null : video };
}

/** A stored playlist setting made safe: { cur: id|null, items: [{ id, title, list, video }] }. */
export function playlistsOf(v) {
  const o = v && typeof v === 'object' ? v : {};
  const items = (Array.isArray(o.items) ? o.items : [])
    .filter((x) => x && x.id && (idOf(x.list) || idOf(x.video)))
    .map((x) => ({ id: String(x.id), title: String(x.title ?? '').trim().slice(0, 60), list: idOf(x.list), video: idOf(x.video) }));
  const cur = items.some((x) => x.id === o.cur) ? o.cur : (items[0]?.id ?? null);
  return { cur, items };
}

/** The chosen playlist, or null. */
export const curOf = (v) => {
  const s = playlistsOf(v);
  return s.items.find((x) => x.id === s.cur) ?? null;
};

/** A new playlist from a name and an address (the name may be empty); null when the address is not YouTube. */
export function newPlaylist(title, url, now = Date.now()) {
  const p = parseYoutube(url);
  if (!p) return null;
  return { id: `pl-${now.toString(36)}`, title: String(title ?? '').trim().slice(0, 60), list: p.list, video: p.video };
}

/** Add it and choose it. A name left empty becomes «Playlist 2»: the caller passes the text for «Playlist». */
export function addPlaylist(v, pl, fallback = 'Playlist') {
  const s = playlistsOf(v);
  const title = pl.title || (s.items.length ? `${fallback} ${s.items.length + 1}` : fallback);
  return { cur: pl.id, items: [...s.items, { ...pl, title }] };
}

export const pickPlaylist = (v, id) => {
  const s = playlistsOf(v);
  return { cur: s.items.some((x) => x.id === id) ? id : s.cur, items: s.items };
};

/** A new name; an empty name is no rename. */
export function renamePlaylist(v, id, title) {
  const s = playlistsOf(v);
  const name = String(title ?? '').trim().slice(0, 60);
  if (!name) return s;
  return { cur: s.cur, items: s.items.map((x) => (x.id === id ? { ...x, title: name } : x)) };
}

/** Remove one; the next one (or none) is chosen. */
export function removePlaylist(v, id) {
  const s = playlistsOf(v);
  const items = s.items.filter((x) => x.id !== id);
  return { cur: items.some((x) => x.id === s.cur) ? s.cur : (items[0]?.id ?? null), items };
}

/** Put one back where it was (Undo). */
export function restorePlaylist(v, pl, at) {
  const s = playlistsOf(v);
  if (s.items.some((x) => x.id === pl.id)) return s;
  const items = [...s.items];
  items.splice(Math.max(0, Math.min(items.length, at)), 0, pl);
  return { cur: pl.id, items };
}

/** The address of the embedded player («youtube-nocookie»: no cookies until it plays; plays inline on a phone). */
export function embedUrl(pl, { autoplay = true, api = '' } = {}) {
  if (!pl) return '';
  const q = new URLSearchParams({ playsinline: '1', rel: '0' });
  if (autoplay) q.set('autoplay', '1');
  if (api) (q.set('enablejsapi', '1'), q.set('origin', api)); // api: the address of this page, so the player may talk to it (messages only, no script from YouTube)
  if (pl.list) q.set('list', pl.list);
  const path = pl.video ? pl.video : 'videoseries';
  return `https://www.youtube-nocookie.com/embed/${path}?${q.toString()}`;
}

/** The address to open in the YouTube app (or YouTube in the browser): it plays in the background there. */
export function openUrl(pl) {
  if (!pl) return '';
  if (pl.list && pl.video) return `https://www.youtube.com/watch?v=${pl.video}&list=${pl.list}`;
  if (pl.list) return `https://www.youtube.com/playlist?list=${pl.list}`;
  return `https://www.youtube.com/watch?v=${pl.video}`;
}

/** The suggestion setting made safe: { off: boolean, day: 'YYYY-MM-DD'|null } (day: «Not today» was pressed that day). */
export const suggestOf = (v) => {
  const o = v && typeof v === 'object' ? v : {};
  return { off: o.off === true, day: /^\d{4}-\d{2}-\d{2}$/.test(o.day ?? '') ? o.day : null };
};

/**
 * «Maybe today»: { key, minutes } or null. Nothing after a session today, nothing when switched off or hidden today.
 *   low:     today's battery, mood or satisfaction is 4 or less (lowToday of wohl.js)
 *   morning: before 11 · evening: from 18 · otherwise a pause
 * rows: today's answers (abAnswers), hour: the hour in Zurich.
 */
export function medSuggest({ hour, done = false, rows = [], today, setting = null }) {
  const s = suggestOf(setting);
  if (s.off || s.day === today || done) return null;
  if (lowToday(rows, today) === true) return { key: 'low', minutes: SUGGEST_MIN };
  if (Number.isFinite(hour) && hour < 11) return { key: 'morning', minutes: SUGGEST_MIN };
  if (Number.isFinite(hour) && hour >= 18) return { key: 'evening', minutes: SUGGEST_MIN };
  return { key: 'day', minutes: SUGGEST_MIN };
}

/** The sentence of a suggestion (English keys for t()). */
export const SUGGEST_TEXT = {
  low: 'Maybe today: {n} minutes to arrive. Your battery or mood was low today.',
  morning: 'Maybe today: {n} minutes to start the day.',
  evening: 'Maybe today: {n} minutes to wind down.',
  day: 'Maybe today: {n} minutes of pause.',
};

/**
 * «Add by address» (Noah 21.12.2026 «c»): the address `#/flow/act/meditation?playlist=<YouTube address>&name=<name>` adds that list to
 * «Playlist» once (so a list can be handed over as one link without its address standing in the code). The parameters are read here;
 * `cleanHash` takes them off the address again so a reload adds nothing a second time.
 * Returns { url, name } or null when the hash carries no `playlist` parameter.
 */
export function playlistParams(hash) {
  const q = String(hash ?? '').split('?')[1];
  if (!q) return null;
  const p = new URLSearchParams(q);
  const url = p.get('playlist');
  return url ? { url, name: String(p.get('name') ?? '').trim().slice(0, 60) } : null;
}

/** The hash without `playlist` and `name` (other parameters stay). */
export function cleanHash(hash) {
  const [path, q] = String(hash ?? '').split('?');
  if (q == null) return path;
  const p = new URLSearchParams(q);
  p.delete('playlist');
  p.delete('name');
  const rest = p.toString();
  return rest ? `${path}?${rest}` : path;
}

/**
 * The store after adding the list of an address: { store, pl, added } or null when the address is no YouTube address.
 * The same list (or video) again is not added twice: it is only chosen (added: false).
 */
export function withImported(v, url, name, fallback = 'Playlist', now = Date.now()) {
  const pl = newPlaylist(name, url, now);
  if (!pl) return null;
  const s = playlistsOf(v);
  const same = s.items.find((x) => x.list === pl.list && x.video === pl.video);
  if (same) return { store: pickPlaylist(s, same.id), pl: same, added: false };
  return { store: addPlaylist(s, pl, fallback), pl, added: true };
}

/** The embedded player's own address: only messages from it count. */
export const YT_ORIGIN = 'https://www.youtube-nocookie.com';
/** At most this many blocked videos are skipped one after the other (a list made only of blocked videos must not loop). */
export const SKIP_MAX = 25;
/** What a player message says: the error code («onError»), else null. The player sends text like {"event":"onError","info":101}. */
export function ytError(data) {
  try {
    const m = typeof data === 'string' ? JSON.parse(data) : data;
    return m && m.event === 'onError' && Number.isFinite(Number(m.info)) ? Number(m.info) : null;
  } catch {
    return null;
  }
}
/** Errors that mean «this video cannot play here»: 100 gone or private, 101 and 150 embedding blocked by the owner. */
export const isBlocked = (code) => code === 100 || code === 101 || code === 150;
/** The two messages the page sends the player: «I am listening» (once it has loaded) and «next video». */
export const YT_LISTEN = JSON.stringify({ event: 'listening', id: 1, channel: 'widget' });
export const YT_NEXT = JSON.stringify({ event: 'command', func: 'nextVideo', args: [] });
