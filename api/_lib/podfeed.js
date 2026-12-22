/**
 * «Mehr Folgen und mehr Quellen» on Hören (Noah 21.12.2026, answers «Dazu alle Folgen per RSS» and «Dazu fyyd (deutsch)»): the pure parts of
 * /api/lake?action=feed and ?action=fyyd, kept free of Node (the fetch is passed in) so a test runs them with invented answers.
 *
 * ?action=feed&id=<Apple show number>: Apple's free directory lists at most the newest 200 episodes of a show. The show's own feed (RSS) has
 *   all of them. The phone cannot read most feeds itself (they send no CORS header), so this server asks Apple for the feed address of the
 *   show and reads the feed. Only a show number comes in; the feed address always comes from Apple, never from the phone.
 *   → { id, name, eps: [{ id, title, date, min, audio, text }] } (newest first, at most FEED_MAX)
 * ?action=fyyd&q=<word>: shows from fyyd.de, a free German podcast directory (no key). → { shows: [{ id, name, maker, art, lang, n, url }] }
 * ?action=fyyd&id=<fyyd number>&page=<n>: one fyyd show with a page of its episodes. → { id, name, maker, art, lang, n, url, eps, next }
 *
 * Nothing costs money: fyyd and Apple need no key, the answers stay in Vercel's cache for hours (FEED_CACHE in api/lake.js), and the
 * daily caps «feed» and «fyyd» (api/_lib/daycap.js) keep the free amount of the server.
 */

export const LOOKUP = 'https://itunes.apple.com/lookup';
export const FYYD = 'https://api.fyyd.de/0.2';
export const FEED_TIMEOUT_MS = 9000;
export const FEED_MAX = 1000;
export const FEED_BYTES = 15 * 1024 * 1024;
export const FYYD_PAGE = 50;
export const TEXT_MAX = 150;

export class FeedError extends Error {
  constructor(code) {
    super(code);
    this.code = code; // 'not_found' | 'no_feed' | 'unreachable'
  }
}

/** An Apple show number (digits) or ''. */
export const okShowId = (raw) => (/^\d{1,12}$/.test(String(raw ?? '')) ? String(raw) : '');
/** A fyyd show number (digits) or ''. */
export const okFyydId = (raw) => (/^\d{1,10}$/.test(String(raw ?? '')) ? String(raw) : '');
/** A search word: 2 to 60 characters, spaces folded; '' else. */
export function okWord(raw) {
  const q = String(raw ?? '').replace(/\s+/g, ' ').trim();
  return q.length >= 2 && q.length <= 60 ? q : '';
}

/** Only a public web address may be read: http(s), a name with a dot, no address of a machine inside a network. */
export function okFeedUrl(raw) {
  let u;
  try {
    u = new URL(String(raw ?? ''));
  } catch {
    return '';
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  if (u.username || u.password) return '';
  const h = u.hostname.toLowerCase();
  if (!h.includes('.') || h.endsWith('.local') || h.endsWith('.internal') || h === 'localhost') return '';
  if (/^[\d.]+$/.test(h) || h.startsWith('[')) return ''; // a bare IP address
  return u.href;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
/** Undoes CDATA and the usual entities of XML/HTML. */
export function unxml(s) {
  return String(s ?? '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => safeChar(Number(d)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => ENT[n]);
}
const safeChar = (n) => (Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '');

/** The text of the first <tag>…</tag> in a piece of XML ('' when missing). */
function tagText(xml, tag) {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i').exec(xml);
  return m ? unxml(m[1]).trim() : '';
}
/** The value of attribute `attr` of the first <tag …>. */
function tagAttr(xml, tag, attr) {
  const m = new RegExp(`<${tag}\\s[^>]*?\\b${attr}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(xml);
  return m ? unxml(m[2] ?? m[3] ?? '').trim() : '';
}

/** A short plain text: no tags, no links, at most TEXT_MAX characters. */
export function shortText(raw, max = TEXT_MAX) {
  const s = unxml(String(raw ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length < 30) return '';
  return s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, '')} …`;
}

/** «1:02:03», «62:03», «3723» → minutes (rounded); 0 unknown. */
export function minutesOf(raw) {
  const s = String(raw ?? '').trim();
  if (/^\d+$/.test(s)) return Math.round(Number(s) / 60);
  const m = /^(?:(\d+):)?(\d{1,3}):(\d{1,2})$/.exec(s);
  if (!m) return 0;
  return Math.round((Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3])) / 60);
}

/** YYYY-MM-DD of a date in a feed (RFC 822) or of fyyd («2024-05-01 10:00:00»); '' when it cannot be read. */
export function dayOf(raw) {
  const s = String(raw ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 10) : '';
}

/** A short, stable sign for a text (the id of an episode that has no number of Apple). */
export function sign(s) {
  let h = 5381;
  for (const c of String(s)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

const https = (u) => String(u ?? '').trim().replace(/^http:\/\//i, 'https://');
const okAudio = (u) => (/^https?:\/\//i.test(String(u ?? '')) && String(u).length <= 700 ? https(u) : '');

/** The show's name and its episodes from the text of an RSS feed (newest first, at most `max`, without episodes that have no sound). */
export function parseFeed(xml, max = FEED_MAX) {
  const text = String(xml ?? '');
  const first = text.search(/<item[\s>]/i);
  const head = first < 0 ? text : text.slice(0, first);
  const name = tagText(head, 'title').slice(0, 100);
  const eps = [];
  const seen = new Set();
  const rx = /<item[\s>]([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = rx.exec(text))) {
    const it = m[1];
    const audio = okAudio(tagAttr(it, 'enclosure', 'url'));
    const title = tagText(it, 'title').slice(0, 200);
    if (!audio || !title) continue;
    const key = tagText(it, 'guid') || audio;
    const id = `f${sign(key)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    eps.push({
      id,
      title,
      date: dayOf(tagText(it, 'pubDate')),
      min: minutesOf(tagText(it, 'itunes:duration')),
      audio,
      text: shortText(tagText(it, 'itunes:summary') || tagText(it, 'description')),
    });
  }
  eps.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return { name, eps: eps.slice(0, max) };
}

/** Reads at most `limit` bytes of a body as text (a feed can be very big; the complete items in that part count). */
export async function readCapped(res, limit = FEED_BYTES) {
  if (!res.body?.getReader) return (await res.text()).slice(0, limit);
  const reader = res.body.getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    size += value.byteLength;
    if (size >= limit) {
      reader.cancel().catch(() => {});
      break;
    }
  }
  const all = new Uint8Array(Math.min(size, limit));
  let at = 0;
  for (const p of parts) {
    const take = Math.min(p.byteLength, all.length - at);
    all.set(p.subarray(0, take), at);
    at += take;
    if (at >= all.length) break;
  }
  return new TextDecoder('utf-8').decode(all);
}

async function ask(doFetch, url, timeout, accept) {
  try {
    const res = await doFetch(url, { headers: { Accept: accept, 'User-Agent': 'packgenerator (podcast list)' }, redirect: 'follow', signal: AbortSignal.timeout(timeout) });
    return res;
  } catch {
    throw new FeedError('unreachable');
  }
}

/** All episodes of an Apple show from its own feed. Throws FeedError not_found (Apple knows no such show), no_feed, unreachable. */
export async function feedOf(showId, { doFetch = (...a) => fetch(...a), timeout = FEED_TIMEOUT_MS } = {}) {
  const look = await ask(doFetch, `${LOOKUP}?${new URLSearchParams({ id: showId, entity: 'podcast' })}`, timeout, 'application/json');
  if (!look.ok) throw new FeedError('unreachable');
  let body;
  try {
    body = await look.json();
  } catch {
    throw new FeedError('unreachable');
  }
  const show = (Array.isArray(body?.results) ? body.results : []).find((x) => String(x?.collectionId ?? '') === showId);
  if (!show) throw new FeedError('not_found');
  const feed = okFeedUrl(show.feedUrl);
  if (!feed) throw new FeedError('no_feed');
  const res = await ask(doFetch, feed, timeout, 'application/rss+xml, application/xml, text/xml, */*');
  if (!res.ok) throw new FeedError('unreachable');
  let xml;
  try {
    xml = await readCapped(res);
  } catch {
    throw new FeedError('unreachable');
  }
  const out = parseFeed(xml);
  return { id: showId, name: out.name || String(show.collectionName ?? '').slice(0, 100), eps: out.eps };
}

const okArt = (u) => (/^https:\/\/[\w.-]+\//.test(String(u ?? '')) ? String(u) : '');

/** A show of fyyd, small. */
export function fyydShowFrom(x) {
  const id = okFyydId(x?.id);
  const name = unxml(x?.title).trim().slice(0, 100);
  if (!id || !name) return null;
  return {
    id,
    name,
    maker: unxml(x.author ?? '').trim().slice(0, 100),
    art: okArt(x.thumbImageURL || x.imgURL),
    lang: String(x.language ?? '').slice(0, 5),
    n: Number(x.episode_count) || 0,
    url: /^https:\/\/fyyd\.de\//.test(String(x.url_fyyd ?? '')) ? String(x.url_fyyd) : '',
  };
}

/** An episode of fyyd, like the ones of a feed. Duration is in seconds there. */
export function fyydEpisodeFrom(x) {
  const audio = okAudio(x?.enclosure);
  const title = unxml(x?.title).trim().slice(0, 200);
  if (!audio || !title) return null;
  return {
    id: `y${okFyydId(x.id) || sign(audio)}`,
    title,
    date: dayOf(x.pubdate ?? x.pub_date),
    min: Math.round((Number(x.duration) || 0) / 60),
    audio,
    text: shortText(x.description),
  };
}

async function fyydAsk(doFetch, path, params, timeout) {
  const res = await ask(doFetch, `${FYYD}${path}?${new URLSearchParams(params)}`, timeout, 'application/json');
  if (!res.ok) throw new FeedError(res.status === 404 ? 'not_found' : 'unreachable');
  try {
    return await res.json();
  } catch {
    throw new FeedError('unreachable');
  }
}

/** Shows of fyyd for a word (German first). */
export async function fyydSearch(q, { doFetch = (...a) => fetch(...a), timeout = FEED_TIMEOUT_MS } = {}) {
  const body = await fyydAsk(doFetch, '/search/podcast', { term: q, count: '20' }, timeout);
  const shows = (Array.isArray(body?.data) ? body.data : []).map(fyydShowFrom).filter(Boolean);
  const de = (s) => (/^de/i.test(s.lang) ? 0 : 1);
  return { shows: shows.sort((a, b) => de(a) - de(b)).slice(0, 12) };
}

/** One fyyd show with one page of its episodes (newest first). next: the number of the next page, or null. */
export async function fyydEpisodes(id, page = 0, { doFetch = (...a) => fetch(...a), timeout = FEED_TIMEOUT_MS } = {}) {
  const body = await fyydAsk(doFetch, '/podcast/episodes', { podcast_id: id, page: String(page), count: String(FYYD_PAGE) }, timeout);
  const show = body?.data && typeof body.data === 'object' ? body.data : null;
  if (!show) throw new FeedError('not_found');
  const s = fyydShowFrom({ ...show, id: show.id ?? id }) ?? { id, name: '', maker: '', art: '', lang: '', n: 0, url: '' };
  const eps = (Array.isArray(show.episodes) ? show.episodes : []).map(fyydEpisodeFrom).filter(Boolean);
  const paging = body?.meta?.paging ?? {};
  const next = Number.isFinite(Number(paging.next_page)) && paging.next_page !== null && Number(paging.next_page) > page && eps.length ? Number(paging.next_page) : null;
  return { ...s, eps, next };
}
