/**
 * «Video-Vorschläge» on Hören (Noah 19.12.2026 «2b», 20.12.2026 «ja youtube schlüssel»): videos from YouTube for a search word,
 * found with Noah's own free key of the YouTube Data API v3. The pure parts of /api/lake?action=youtube&q=…, kept free of Node
 * (the fetch is passed in) so a test can run them with invented answers.
 *
 * The key lives only in the Vercel environment (YOUTUBE_API_KEY), never in the code, the app or the answer. The phone asks this
 * function, never YouTube: only the search word goes out, and YouTube sees nothing of the person until a video is played.
 *
 * Source: GET https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=…&maxResults=…&key=…
 *   → { items: [ { id: { videoId }, snippet: { title, channelTitle, publishedAt, thumbnails: { medium: { url } } } } ] }
 * A search costs 100 of the 10 000 free units a day, so the answer is kept for a day in Vercel's cache (YT_CACHE in api/lake.js)
 * and the daily cap «youtube» (api/_lib/daycap.js) stops long before the free amount is used up. Nothing costs money: over the
 * free amount YouTube only answers 403 «quotaExceeded», and the app shows its quiet line.
 *
 * The answer: { q, items: [{ id, title, channel, published, thumb, sec }], next } (next: the page token for «Mehr laden», '' at the end) (published: YYYY-MM-DD; sec: the length in seconds, 0 unknown).
 * The length comes from a second, cheap question (videos?part=contentDetails, 1 unit for all ids); when it fails, the videos come without it.
 *
 * «Videos einfacher» (Noah 20.12.2026, «1a»): the pictures load straight from YouTube (thumb, i.ytimg.com), not through this server.
 */

export const YT_SEARCH = 'https://www.googleapis.com/youtube/v3/search';
export const YT_TIMEOUT_MS = 8000;
export const YT_MAX = 12;
export const YT_ENV = ['YOUTUBE_API_KEY'];
export const YT_VIDEOS = 'https://www.googleapis.com/youtube/v3/videos';

/** A YouTube video id (11 signs) or ''. */
export const okVideoId = (raw) => (/^[\w-]{11}$/.test(String(raw ?? '')) ? String(raw) : '');
/** The address of the medium picture of a video (320×180). */
export const thumbOf = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/** «PT1H2M3S» → 3723; anything else → 0. */
export function secOf(iso) {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(iso ?? ''));
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
}
/** The address that asks the lengths of several videos at once (1 unit). */
export const durationsUrl = (ids, key) => `${YT_VIDEOS}?${new URLSearchParams({ part: 'contentDetails', id: ids.join(','), key })}`;
/** { id: seconds } from that answer. */
export function durationsFrom(body) {
  const out = {};
  for (const it of Array.isArray(body?.items) ? body.items : []) {
    const id = okVideoId(it?.id);
    if (id) out[id] = secOf(it?.contentDetails?.duration);
  }
  return out;
}

export class YoutubeError extends Error {
  constructor(code) {
    super(code);
    this.code = code; // 'no_key' | 'quota' | 'unreachable'
  }
}

/** A page token of YouTube («Mehr laden», Noah 21.12.2026 «c»): letters, digits, - and _ only, at most 60 signs; '' when it is not one. */
export const okPage = (raw) => (/^[A-Za-z0-9_-]{2,60}$/.test(String(raw ?? '')) ? String(raw) : '');
/** One «Mehr laden» costs as much as a search (100 units), so the app asks for at most this many pages per word. */
export const YT_PAGES = 4;

/** A search word as the app sends it: 2 to 80 characters after trimming, no line breaks; '' when it is not one. */
export function okQuery(raw) {
  const q = String(raw ?? '').replace(/\s+/g, ' ').trim();
  return q.length >= 2 && q.length <= 80 ? q : '';
}

/** The address of one search (videos only, German first, moderate safe search, Swiss region). */
export function searchUrl(q, key, n = YT_MAX, page = '') {
  const p = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    q,
    maxResults: String(Math.max(1, Math.min(YT_MAX, n))),
    relevanceLanguage: 'de',
    regionCode: 'CH',
    safeSearch: 'moderate',
    videoEmbeddable: 'true',
    key,
  });
  if (okPage(page)) p.set('pageToken', page);
  return `${YT_SEARCH}?${p}`;
}

const unescape = (s) =>
  String(s ?? '')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

/** The items of YouTube's answer, small and checked: a video id of 11 signs, a title, the channel, a https picture. */
export function itemsFrom(body) {
  const list = Array.isArray(body?.items) ? body.items : [];
  const out = [];
  for (const it of list) {
    const id = it?.id?.videoId;
    if (typeof id !== 'string' || !/^[\w-]{11}$/.test(id)) continue;
    const s = it.snippet ?? {};
    const title = unescape(s.title).trim();
    if (!title) continue;
    const th = s.thumbnails?.medium?.url ?? s.thumbnails?.default?.url ?? '';
    out.push({
      id,
      title: title.slice(0, 200),
      channel: unescape(s.channelTitle).trim().slice(0, 100),
      published: typeof s.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s.publishedAt) ? s.publishedAt.slice(0, 10) : '',
      thumb: /^https:\/\/i\d?\.ytimg\.com\//.test(th) ? th : '',
    });
    if (out.length >= YT_MAX) break;
  }
  return out;
}

/** One search with the key. Throws YoutubeError: no_key (not set), quota (403 from YouTube), unreachable (anything else). */
export async function findVideos(q, { key, page = '', doFetch = (...a) => fetch(...a), timeout = YT_TIMEOUT_MS } = {}) {
  if (!key) throw new YoutubeError('no_key');
  let res;
  try {
    res = await doFetch(searchUrl(q, key, YT_MAX, page), { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(timeout) });
  } catch {
    throw new YoutubeError('unreachable');
  }
  if (res.status === 403) throw new YoutubeError('quota');
  if (!res.ok) throw new YoutubeError('unreachable');
  let body;
  try {
    body = await res.json();
  } catch {
    throw new YoutubeError('unreachable');
  }
  const items = itemsFrom(body);
  const next = okPage(body?.nextPageToken);
  // the lengths: a second question of 1 unit; without them the videos still come
  if (items.length) {
    try {
      const r = await doFetch(durationsUrl(items.map((x) => x.id), key), { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(timeout) });
      const secs = r.ok ? durationsFrom(await r.json()) : {};
      for (const x of items) x.sec = secs[x.id] ?? 0;
    } catch {
      for (const x of items) x.sec = 0;
    }
  }
  return { q, items, next };
}
