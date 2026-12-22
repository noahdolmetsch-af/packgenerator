/**
 * «Videos» on Hören (Noah 19.12.2026 «2b»): videos play right in the app. Two kinds, pure rules, tested in tests/hoeren-videos.test.js.
 *
 * - YouTube: any link you paste (a video, a short, a playlist, a channel) plays in the embedded «youtube-nocookie» player, loaded only after a
 *   tap (YouTube hears of the visit only then, and it sees what you watch). «My videos» keep the links (setting `hoeren`, field `videos`, in the
 *   backup; only the ids, never a whole address). Suggestions found by YouTube itself need a free key on our server; that comes when Noah
 *   makes one (Noah «2b»), until then «Search on YouTube» opens YouTube's own search for the topics.
 * - Video podcasts: episodes of Apple's free podcast directory that are videos (MP4), for the topics of Hören or a search word; they play in
 *   a video element on the page.
 */
import { parseYoutube, embedUrl, openUrl } from '../medplaylist.js';

export const VIDEOS_CACHE = 'hoeren.videos.cache';
export const CACHE_HOURS = 6;
export const MAX_VIDEOS = 50;
export const PER_TOPIC = 16; // kept per topic (the page shows POD_FIRST first, «More» the next POD_STEP; «Mehr laden» Noah 21.12.2026 «c»)
export const POD_FIRST = 4;
export const POD_STEP = 4;
export const POD_SEARCH = 40; // a search word of the own field: so many video episodes at most
export const TOPICS_ASKED = 5;

const ID = /^[A-Za-z0-9_-]{6,64}$/;
const idOf = (s) => (typeof s === 'string' && ID.test(s) ? s : null);
const HOST = /^(www\.|m\.)?(youtube\.com|youtube-nocookie\.com)$/i;

/**
 * What a YouTube address points to: { list, video } (at least one), or null. Besides the addresses of medplaylist.js (watch, youtu.be,
 * playlist, embed) also a short (/shorts/ID), a live video (/live/ID) and a channel (/channel/UC…, its list of uploads «UU…»).
 */
export function ytOf(input) {
  const raw = String(input ?? '').trim();
  if (!raw) return null;
  let u;
  try {
    u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (/^https?:$/.test(u.protocol) && HOST.test(u.hostname)) {
    const [, kind, seg] = u.pathname.split('/');
    if ((kind === 'shorts' || kind === 'live') && idOf(seg)) return { list: null, video: seg };
    if (kind === 'channel' && /^UC[A-Za-z0-9_-]{22}$/.test(seg ?? '')) return { list: `UU${seg.slice(2)}`, video: null };
    if (kind === 'playlist') {
      const list = idOf(u.searchParams.get('list'));
      return list && !/^RD/.test(list) ? { list, video: null } : null;
    }
  }
  return parseYoutube(raw);
}

/** A pasted line: is it a YouTube address at all (also one we cannot play, like a @name)? */
export const looksLikeYoutube = (s) => /(^|\/\/|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)(\/|$)/i.test(String(s ?? '').trim());

/** The stored videos, cleaned: [{ id, title, list, video }]. */
export function videosOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.videos) ? raw.videos : []) {
    const list = idOf(x?.list);
    const video = idOf(x?.video);
    const id = String(x?.id ?? '');
    if (!/^v-[a-z0-9]{2,20}$/.test(id) || (!list && !video) || out.some((y) => y.id === id)) continue;
    out.push({ id, title: String(x?.title ?? '').trim().slice(0, 80), list, video });
  }
  return { videos: out.slice(0, MAX_VIDEOS) };
}

/** A new video from an address and a name (the name may be empty); null when the address is not one YouTube can play. */
export function newVideo(url, title, now = Date.now()) {
  const p = ytOf(url);
  if (!p) return null;
  return { id: `v-${now.toString(36)}`, title: String(title ?? '').trim().slice(0, 80), list: p.list, video: p.video };
}
/** Add it on top. A name left empty: the caller passes «Video 3» or «Playlist» (fallback). The same video again is not added twice. */
export function withVideo(st, v, fallback = 'Video') {
  const mine = st.videos ?? [];
  if (mine.some((x) => x.list === v.list && x.video === v.video)) return st;
  return { ...st, videos: [{ ...v, title: v.title || `${fallback} ${mine.length + 1}` }, ...mine].slice(0, MAX_VIDEOS) };
}
export function withVideoRenamed(st, id, title) {
  const name = String(title ?? '').trim().slice(0, 80);
  if (!name) return st;
  return { ...st, videos: (st.videos ?? []).map((x) => (x.id === id ? { ...x, title: name } : x)) };
}
export const withoutVideo = (st, id) => ({ ...st, videos: (st.videos ?? []).filter((x) => x.id !== id) });

/** What the stage shows: a YouTube video (embed) or an MP4 of a podcast. */
export const ytStage = (v) => ({ kind: 'yt', id: v.id, title: v.title, src: embedUrl(v), open: openUrl(v) });
export const podStage = (e) => ({ kind: 'mp4', id: e.id, title: e.title, show: e.show, src: e.video, open: e.link });

/** YouTube's own search for a topic (opens YouTube; nothing is loaded in the app). */
export const ytSearchUrl = (q) => `https://www.youtube.com/results?${new URLSearchParams({ search_query: String(q ?? '').trim() })}`;

/** A result of the podcast directory that is a video: the episode with its video address (https), or null. */
export function videoEpisodeOf(x) {
  if (String(x?.episodeContentType ?? '').toLowerCase() !== 'video') return null;
  const url = String(x?.episodeUrl ?? '').trim();
  if (!/^https?:\/\//i.test(url) || url.length > 700) return null;
  const id = String(x?.trackId ?? '');
  const showId = String(x?.collectionId ?? '');
  const title = String(x?.trackName ?? '').trim();
  if (!/^\d{1,20}$/.test(id) || !/^\d{1,20}$/.test(showId) || !title) return null;
  return {
    id,
    showId,
    show: String(x.collectionName ?? '').slice(0, 100),
    title: title.slice(0, 200),
    min: Math.round((Number(x.trackTimeMillis) || 0) / 60000),
    date: String(x.releaseDate ?? '').slice(0, 10),
    link: `https://podcasts.apple.com/podcast/id${showId}?i=${id}`,
    video: url.replace(/^http:\/\//i, 'https://'),
  };
}
/** All video episodes of an answer, newest first, each once, at most n. */
export function videoEpisodesFrom(results, n = 20) {
  const out = [];
  for (const x of Array.isArray(results) ? results : []) {
    const e = videoEpisodeOf(x);
    if (e && !out.some((y) => y.id === e.id)) out.push(e);
  }
  return out.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0)).slice(0, n);
}

/** The topics asked for video podcasts: the first topics of Hören with their first search word. */
export const videoTopics = (st, n = TOPICS_ASKED) =>
  (st.shelves ?? [])
    .filter((s) => s.terms?.[0])
    .slice(0, n)
    .map((s) => ({ id: s.id, name: s.name, term: s.terms[0] }));
