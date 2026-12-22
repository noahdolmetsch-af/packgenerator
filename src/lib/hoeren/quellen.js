/**
 * «Hörbücher» with more sources (Noah 21.12.2026, package E of «mehr Folgen und mehr Quellen»: «Hörspiele SRF, ARD, DLF als Podcast» and «alle drei»:
 * children's, falling-asleep and Ö1 radio plays, Old Time Radio, vorleser.net): the filter «Source» on the audiobook page. Four sources:
 *
 * - `librivox`: the free LibriVox shelf of the Internet Archive (the page as it was; katalog.js).
 * - `otr`: «Old Time Radio» of the Internet Archive (`collection:oldtimeradio`, English radio shows 1930–1960, free of copyright). Same archive, same
 *   rows and chapters (each recording of a show is a chapter); the archive keeps no length for them, so there is no length filter.
 * - `hoerspiel`: radio plays of the stations SRF, ARD, Deutschlandfunk and Ö1 as podcast episodes from Apple's free directory (the same one as
 *   the Podcasts tab; only the search words go out). Rows and player are the ones of the podcasts.
 * - `kinder`: children's radio plays and stories to fall asleep to, the same way.
 *
 * vorleser.net has no free interface: it stays a link at the end of the page (MORE_LINKS in katalog.js). Pure rules, tested in
 * tests/hoeren-quellen.test.js; the directory: hoerspiel-api.js.
 */
import { episodeFrom } from './hoeren.js';

export const START_SRC = 'librivox';

/** The sources. name, all (the title of the whole list): English keys for t(). api: where the list comes from. groups: the filters that make sense for it. */
export const QUELLEN = [
  { id: 'librivox', name: 'Audiobooks', all: 'All audiobooks', api: 'archive', groups: ['lang', 'len', 'art', 'sort'] },
  { id: 'hoerspiel', name: 'Radio plays', all: 'All radio plays', api: 'podcast', groups: ['art', 'len'] },
  { id: 'kinder', name: 'Children and sleep', all: 'All stories and radio plays', api: 'podcast', groups: ['art', 'len'] },
  { id: 'otr', name: 'Old Time Radio', all: 'All radio shows', api: 'archive', groups: ['art', 'sort'] },
];
export const quelleOf = (id) => QUELLEN.find((q) => q.id === id) ?? QUELLEN[0];
export const isPodcastSrc = (id) => quelleOf(id).api === 'podcast';
export const hasGroup = (src, group) => quelleOf(src).groups.includes(group);

/**
 * The stations. terms: what is asked in the directory (the first one is enough for «all stations»); hosts: whose servers carry the show. The
 * directory names no maker for an episode, but the address of the feed and of the sound tells it (checked with the real directory on 21.12.2026:
 * «SRF Hörspiel» gave 100 hits, all from srf.ch; words like «ARD Hörspiel» also find other makers, which the hosts keep out).
 */
export const SENDER = [
  { id: 'srf', name: 'SRF', terms: ['SRF Hörspiel', 'SRF Krimi Hörspiel'], hosts: ['srf.ch'] },
  {
    id: 'ard',
    name: 'ARD',
    terms: ['ARD Hörspiel', 'Hörspiel WDR', 'Hörspiel NDR'],
    hosts: ['ard.de', 'ardaudiothek.de', 'br.de', 'wdr.de', 'ndr.de', 'swr.de', 'mdr.de', 'hr.de', 'sr.de', 'rbb-online.de', 'rbb.de', 'radiobremen.de', 'bremenzwei.de', 'ard-mcdn.de'],
  },
  { id: 'dlf', name: 'Deutschlandfunk', terms: ['Deutschlandfunk Kultur Hörspiel', 'Hörspiel Deutschlandradio'], hosts: ['deutschlandfunk.de', 'deutschlandfunkkultur.de', 'deutschlandradio.de', 'dradio.de', 'kakadu.de'] },
  { id: 'oe1', name: 'Ö1', terms: ['Hörspiel ORF Ö1', 'Ö1 Hörspiel'], hosts: ['orf.at'] },
];
/** Children and sleep: two kinds, each with its search words. */
export const KINDER_ARTEN = [
  { id: 'kinder', name: 'Radio plays for children', terms: ['Kinder Hörspiel', 'Märchen für Kinder Hörspiel'] },
  { id: 'schlaf', name: 'To fall asleep', terms: ['Einschlafgeschichten', 'Gute Nacht Geschichte zum Einschlafen'] },
];
/** Old Time Radio: kinds by the keywords of the recordings (subject). */
export const OTR_ARTEN = [
  { id: 'krimi', name: 'Crime and mystery', q: '(subject:(crime OR detective OR mystery OR "private eye"))' },
  { id: 'comedy', name: 'Comedy', q: '(subject:(comedy OR humor OR humorous OR sitcom))' },
  { id: 'scifi', name: 'Science fiction', q: '(subject:("science fiction" OR sci-fi OR "dimension x" OR "x minus one"))' },
  { id: 'western', name: 'Westerns', q: '(subject:(western OR frontier OR cowboy))' },
  { id: 'grusel', name: 'Suspense and horror', q: '(subject:(suspense OR horror OR thriller OR supernatural))' },
  { id: 'abenteuer', name: 'Adventure', q: '(subject:(adventure OR action))' },
  { id: 'weihnachten', name: 'Christmas', q: '(subject:(christmas OR holiday))' },
];

/** The kinds to pick for a source: the second row of the filter (for the stations it is the station). */
export const artenOfSrc = (src, librivox = []) => ({ librivox, hoerspiel: SENDER, kinder: KINDER_ARTEN, otr: OTR_ARTEN })[src] ?? [];

/** What the second row is called: the English key for t(). */
export const artGroupName = (src) => (src === 'hoerspiel' ? 'Radio station' : 'Kind');
/** The «all» choice of that row: the English key for t(). */
export const artAllName = (src) => (src === 'hoerspiel' ? 'All stations' : 'All kinds');

/** The search words to ask: one per station or kind for «all», else all words of the one chosen; with a typed word each is followed by it. */
export function podcastTerms(f) {
  const list = artenOfSrc(f.src);
  const pick = f.art ? list.filter((a) => a.id === f.art) : list;
  const base = f.art ? pick.flatMap((a) => a.terms) : pick.map((a) => a.terms[0]);
  const w = String(f.q ?? '').trim();
  return base.map((term) => (w ? `${term} ${w}` : term));
}

const hostOf = (u) => {
  try {
    return new URL(String(u ?? '')).hostname.toLowerCase();
  } catch {
    return '';
  }
};
/** Does one of these hosts (or a part before it: «feeds.wdr.de») belong to the station? */
export const isSender = (s, hosts) => (hosts ?? []).some((h) => s.hosts.some((d) => h === d || h.endsWith(`.${d}`)));

/** An episode of the directory as our episode with the hosts of its feed and sound; null when it is none. */
export function playFrom(x) {
  const e = episodeFrom(x, 'search');
  return e ? { ...e, hosts: [...new Set([hostOf(x?.feedUrl), hostOf(x?.episodeUrl)].filter(Boolean))] } : null;
}

export const MIN_PLAY = 3; // minutes: trailers and announcements stay out
export const PER_SHOW_MAX = 40; // one show with a hundred episodes does not fill the list alone

/**
 * The episodes of the answers for the filters: the stations' ones only from their servers, doubles out, trailers out, newest first, at most
 * PER_SHOW_MAX of one show. Children and sleep keep what the directory finds for the words (those shows are made by many small makers).
 */
export function keepPlays(eps, f) {
  const senders = f.src === 'hoerspiel' ? (f.art ? SENDER.filter((s) => s.id === f.art) : SENDER) : null;
  const seen = new Set();
  const perShow = {};
  return (eps ?? [])
    .filter((e) => e && !seen.has(e.id) && seen.add(e.id))
    .filter((e) => e.min >= MIN_PLAY || e.min === 0)
    .filter((e) => !senders || senders.some((s) => isSender(s, e.hosts)))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((e) => (perShow[e.showId] = (perShow[e.showId] ?? 0) + 1) <= PER_SHOW_MAX);
}

/** The key under which the answer of a list is kept on this device. */
export const playsKey = (f) => `${f.src}:${f.art || 'all'}`;
