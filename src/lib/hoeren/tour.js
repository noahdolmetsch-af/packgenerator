/**
 * «Hör-Tipp» meets «Hören» (Noah 17.12.2026 «Hörtipp optimieren mit richtigen Absprüngen zu echten Podcasts und bessere Verknüpfung von
 * bestehendem»): the card «Ready for today?» (Unterwegs, Packen) shows, next to your own links, one real episode from the library Hören
 * that fits the kind of tour. Pure, tested in tests/hoeren-tour.test.js. Nothing here asks the network: the episodes come from the saved answer.
 */
import { shelfEpisodes, episodeLink } from './hoeren.js';

/** Which topic of Hören fits which kind of tour: the first one that exists in your topics wins (the ids of the start topics and of the suggested ones, own-…). */
export const SHELF_FOR_KIND = {
  bikepacking: ['rennen', 'own-radreise', 'own-gravel', 'own-mtb', 'draussen'],
  ski: ['skitouren', 'own-ski', 'draussen'],
  hiking: ['own-wandern', 'draussen'],
  weekend: ['draussen'],
  travel: ['draussen'],
};
const FALLBACK = ['draussen'];

/** The topic of Hören for a kind of tour (domain key), or null when none of its topics exists any more. */
export function shelfForKind(st, domain) {
  const ids = SHELF_FOR_KIND[domain] ?? FALLBACK;
  for (const id of ids) {
    const s = st.shelves.find((x) => x.id === id);
    if (s) return s;
  }
  return null;
}

/**
 * The episode for a kind of tour: the newest fitting one of its topic that is not marked (saved ones stand on top of Hören, heard and hidden ones are gone).
 * skip: «Other» passed this many; after the last one the first comes again. Returns { shelf, episode } or { shelf, episode: null } or null (no topic).
 */
export function tourEpisode(st, cache, { domain, today = '', skip = 0 } = {}) {
  const shelf = shelfForKind(st, domain);
  if (!shelf) return null;
  const at = (n) => shelfEpisodes(shelf, cache, st.marks, 1, { today, skip: n })[0] ?? null;
  return { shelf, episode: at(skip) ?? (skip ? at(0) : null) };
}

/** The page of a show in Apple's directory (it offers Spotify, Apple, Google and others by itself): a standing tip for a kind of tour. */
export const showLink = (showId) => `https://podcasts.apple.com/podcast/id${String(showId).replace(/\D/g, '')}`;

/** The state with one mark set on an episode (m: 'saved' | 'heard' | 'hidden') or taken off (null). Same rule as the page Hören. */
export function withMark(st, e, m, today, keep) {
  const marks = { ...st.marks };
  if (m) marks[e.id] = m === 'saved' ? { s: m, at: today, e: keep(e) } : { s: m, at: today };
  else delete marks[e.id];
  return { ...st, marks };
}

const HOSTS = [
  [/(^|\.)spotify\.com$|^spotify\.link$/, 'Spotify'],
  [/(^|\.)podcasts\.apple\.com$/, 'Apple Podcasts'],
  [/(^|\.)music\.youtube\.com$/, 'YouTube Music'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)soundcloud\.com$/, 'SoundCloud'],
  [/(^|\.)podcasts\.google\.com$/, 'Google Podcasts'],
  [/(^|\.)(deezer\.com|deezer\.page\.link)$/, 'Deezer'],
  [/(^|\.)music\.amazon\.[a-z.]+$/, 'Amazon Music'],
  [/(^|\.)(srf\.ch)$/, 'SRF'],
  [/(^|\.)(podbean\.com|anchor\.fm|podigee\.io|omnycontent\.com|buzzsprout\.com)$/, 'Podcast'],
];
/** Where a link jumps to, in one or two words («Spotify», «YouTube», …); the plain host name for an unknown site; '' for no web address. */
export function linkTarget(url) {
  let host;
  try {
    host = new URL(String(url ?? '')).hostname.toLowerCase();
  } catch {
    return '';
  }
  if (!host) return '';
  for (const [rx, name] of HOSTS) if (rx.test(host)) return name;
  return host.replace(/^www\./, '');
}
