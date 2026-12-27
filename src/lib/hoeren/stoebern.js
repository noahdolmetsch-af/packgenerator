/**
 * «Stöbern» on Hören (Noah 19.12.2026 «ich möchte links zu noch viel mehr podcast sammlungen haben», answer «1b 2a 3b 4a 5a»):
 * a closed part under the topics with links OUT to big free podcast collections. Nothing is loaded from them; a tap opens the
 * collection in a new tab (or the podcast app). No account, no server, no key (Podcast Index stays out, «3b»).
 *
 * Groups (fixed order): Apple's categories (store CH), Apple's top charts (CH, DE, AT, US, GB and per category), lists made by
 * people (fyyd, Listen Notes) and the public broadcasters (SRF, ARD Sounds, Deutschlandfunk). A built-in link can be hidden
 * (with Undo, «Hidden» brings it back); your own links (name + address) can be added, renamed and deleted (with Undo).
 *
 * Stored in the setting `hoeren` (hoeren.js stateOf): links: [{ id, name, url }] (yours), hideLinks: [built-in id].
 * name of a built-in link: an English key for t(); brand: a name that is the same in every language (not translated).
 */
import { BS_AREAS, BS_PODCAST } from '../bewusstseinsschule.js';

export const STORE = 'ch'; // Apple's Swiss store: German titles and the shows people in Switzerland hear
export const MAX_OWN = 40;
export const NAME_MAX = 60;
export const URL_MAX = 500;

const genre = (id, name) => ({ id: `genre-${id}`, name, url: `https://podcasts.apple.com/${STORE}/genre/${id}` });
const chart = (cc, name) => ({ id: `charts-${cc}`, name, url: `https://podcasts.apple.com/${cc}/charts` });
const chartOf = (id, name) => ({ id: `charts-${STORE}-${id}`, name, url: `https://podcasts.apple.com/${STORE}/charts?genre=${id}` });

/** The built-in collections. The categories that fit the app (sport, outdoors, health) come first. */
export const LINK_GROUPS = [
  {
    id: 'genres',
    name: 'Apple Podcasts categories',
    sub: 'The best-known shows of a category, in the Swiss store',
    links: [
      genre(1545, 'Sports|podcast genre'),
      genre(1551, 'Running|podcast genre'),
      genre(1559, 'Wilderness|podcast genre'),
      genre(1556, 'Tennis|podcast genre'),
      genre(1512, 'Health and fitness|podcast genre'),
      genre(1514, 'Fitness|podcast genre'),
      genre(1320, 'Places and travel|podcast genre'),
      genre(1502, 'Leisure|podcast genre'),
      genre(1500, 'Self-improvement|podcast genre'),
      genre(1533, 'Science|podcast genre'),
      genre(1304, 'Education|podcast genre'),
      genre(1324, 'Society and culture|podcast genre'),
      genre(1487, 'History|podcast genre'),
      genre(1489, 'News|podcast genre'),
      genre(1321, 'Business|podcast genre'),
      genre(1318, 'Technology|podcast genre'),
      genre(1303, 'Comedy|podcast genre'),
      genre(1488, 'True crime|podcast genre'),
      genre(1483, 'Fiction|podcast genre'),
      genre(1301, 'Arts|podcast genre'),
      genre(1310, 'Music|podcast genre'),
      genre(1309, 'TV and film|podcast genre'),
      genre(1314, 'Religion and spirituality|podcast genre'),
      genre(1305, 'Kids and family|podcast genre'),
    ],
  },
  {
    id: 'charts',
    name: 'Top charts',
    sub: 'What many people listen to right now, by country and category',
    links: [
      chart('ch', 'Top in Switzerland'),
      chart('de', 'Top in Germany'),
      chart('at', 'Top in Austria'),
      chart('us', 'Top in the USA'),
      chart('gb', 'Top in Great Britain'),
      chartOf(1545, 'Top sports'),
      chartOf(1512, 'Top health and fitness'),
      chartOf(1502, 'Top leisure'),
      chartOf(1533, 'Top science'),
      chartOf(1487, 'Top history'),
      chartOf(1489, 'Top news'),
    ],
  },
  {
    id: 'people',
    name: 'Lists made by people',
    sub: 'Collections that listeners put together',
    links: [
      { id: 'fyyd', name: 'fyyd', brand: true, note: 'German podcast directory with lists by listeners', url: 'https://fyyd.de/' },
      { id: 'listennotes', name: 'Listen Notes', brand: true, note: 'Playlists of episodes and shows', url: 'https://www.listennotes.com/de/podcast-playlists' },
    ],
  },
  {
    id: 'radio',
    name: 'Public broadcasters',
    sub: 'Podcasts of SRF, ARD and Deutschlandfunk, all free',
    links: [
      { id: 'srf', name: 'SRF Audio', brand: true, note: 'All podcasts of Swiss radio', url: 'https://www.srf.ch/audio' },
      { id: 'srf-themen', name: 'SRF by topic', note: 'Sport, knowledge, culture and more', url: 'https://www.srf.ch/audio/themen' },
      { id: 'ard', name: 'ARD Sounds', brand: true, note: 'Formerly ARD Audiothek: podcasts of all ARD stations', url: 'https://www.ardaudiothek.de/' },
      { id: 'dlf', name: 'Deutschlandfunk', brand: true, note: 'Background, science and talks', url: 'https://www.deutschlandfunk.de/' },
      { id: 'dlf-kultur', name: 'Deutschlandfunk Kultur', brand: true, note: 'Features, radio plays and culture', url: 'https://www.deutschlandfunkkultur.de/' },
      { id: 'dlf-nova', name: 'Deutschlandfunk Nova', brand: true, note: 'Short podcasts on science and everyday life', url: 'https://www.deutschlandfunknova.de/podcasts' },
    ],
  },
  {
    // Noah 21.12.2026 «2c»: the talks of the BewusstseinsSchule (Robin Kaiser) to listen to; his meditations stand under Exercises
    id: 'bewusstsein',
    name: 'Awareness and meditation',
    sub: 'Talks, videos and podcast of Robin Kaiser; each one opens in a new tab',
    links: BS_AREAS.filter((a) => ['reflexionen', 'impulse1', 'physik'].includes(a.id)).map((a) => ({ id: `bs-${a.id}`, name: a.name, brand: true, note: a.note, url: a.url })).concat({ id: 'bs-podcast', name: BS_PODCAST.name, brand: true, note: BS_PODCAST.note, url: BS_PODCAST.url }),
  },
];

export const BUILT_IN_IDS = LINK_GROUPS.flatMap((g) => g.links.map((l) => l.id));
export const builtInCount = BUILT_IN_IDS.length;

/**
 * A typed address as a link we may open: only http(s); a bare «fyyd.de/xyz» gets https://; http becomes https;
 * '' when it is no web address (javascript:, mailto:, a word without a dot, too long).
 */
export function linkUrl(raw) {
  let s = String(raw ?? '').trim();
  if (!s || s.length > URL_MAX || /\s/.test(s)) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s.replace(/^\/+/, '')}`;
  let u;
  try {
    u = new URL(s);
  } catch {
    return '';
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  if (!u.hostname.includes('.') || u.username || u.password) return '';
  u.protocol = 'https:';
  return u.href;
}

/** A short name for a new link from its address: the host without «www.». */
export const nameFromUrl = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '').slice(0, NAME_MAX);
  } catch {
    return '';
  }
};

/** The own links and hidden ids of a stored state, cleaned (used by stateOf). */
export function linksOf(raw) {
  const links = [];
  for (const x of Array.isArray(raw?.links) ? raw.links : []) {
    const url = linkUrl(x?.url);
    const id = String(x?.id ?? '');
    const name = String(x?.name ?? '').trim().slice(0, NAME_MAX);
    if (url && /^own-[\w-]{1,40}$/.test(id) && !links.some((l) => l.id === id)) links.push({ id, name: name || nameFromUrl(url), url });
  }
  const hideLinks = [...new Set((Array.isArray(raw?.hideLinks) ? raw.hideLinks : []).map(String))].filter((id) => BUILT_IN_IDS.includes(id));
  return { links: links.slice(0, MAX_OWN), hideLinks };
}

/** The groups to show: built-in links without the hidden ones (a group with nothing left goes away). */
export const shownGroups = (st) => {
  const hidden = new Set(st.hideLinks ?? []);
  return LINK_GROUPS.map((g) => ({ ...g, links: g.links.filter((l) => !hidden.has(l.id)) })).filter((g) => g.links.length);
};
/** The hidden built-in links, in their order. */
export const hiddenLinks = (st) => {
  const hidden = new Set(st.hideLinks ?? []);
  return LINK_GROUPS.flatMap((g) => g.links.filter((l) => hidden.has(l.id)));
};
/** How many links «Stöbern» offers now (the number in its closed row). */
export const linkCount = (st) => shownGroups(st).reduce((n, g) => n + g.links.length, 0) + (st.links?.length ?? 0);

/** The text of a built-in link (proper names stay as they are). */
export const linkName = (l, tr = (x) => x) => (l.brand || String(l.id).startsWith('own-') ? l.name : tr(l.name));

export const withHidden = (st, id, on) => {
  const rest = (st.hideLinks ?? []).filter((x) => x !== id);
  return { ...st, hideLinks: on && BUILT_IN_IDS.includes(id) ? [...rest, id] : rest };
};
/** A new own link (it stands first); false when the address is no web address or the list is full. */
export function withLink(st, { id, name, url }) {
  const u = linkUrl(url);
  if (!u || (st.links ?? []).length >= MAX_OWN) return false;
  const n = String(name ?? '').trim().slice(0, NAME_MAX) || nameFromUrl(u);
  return { ...st, links: [{ id, name: n, url: u }, ...(st.links ?? [])] };
}
export const withLinkRenamed = (st, id, name) => ({ ...st, links: (st.links ?? []).map((l) => (l.id === id ? { ...l, name: String(name).trim().slice(0, NAME_MAX) || l.name } : l)) });
export const withLinkAddress = (st, id, url) => {
  const u = linkUrl(url);
  return u ? { ...st, links: (st.links ?? []).map((l) => (l.id === id ? { ...l, url: u } : l)) } : false;
};
export const withoutLink = (st, id) => ({ ...st, links: (st.links ?? []).filter((l) => l.id !== id) });
/** Is this address already one of the links (built-in or own)? Then «Add» says so instead of keeping it twice. */
export const knownUrl = (st, url) => {
  const u = linkUrl(url);
  return !!u && [...LINK_GROUPS.flatMap((g) => g.links), ...(st.links ?? [])].some((l) => linkUrl(l.url) === u);
};
