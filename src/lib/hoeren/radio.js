/**
 * «Radio» on Hören (Noah 19.12.2026 «1a»: radio live in the player of Hören). Pure rules, tested in tests/hoeren-radio.test.js.
 *
 * - A short start list of public stations (SRF, Radio Swiss Pop/Classic/Jazz, Deutschlandfunk) with their stream address.
 * - «Search stations» asks the free, open station directory Radio Browser (radio-browser.info: no account, no key; only the search word goes
 *   out). Only stations with an https stream are kept (an http stream would be blocked on the app's https page).
 * - When a stream of the start list does not play, the app asks the directory once for the same name and tries its address.
 * - «My stations»: stations you starred, in the setting `hoeren` (field `stations`, in the backup; rename and remove with Undo).
 * A station plays as a live item of the player (player.svelte.js): no bar, no jumps, no speed, nothing to remember, the sleep timer works.
 */

export const RB_HOSTS = ['de1.api.radio-browser.info', 'fi1.api.radio-browser.info', 'at1.api.radio-browser.info'];
export const MAX_STATIONS = 50;
export const SEARCH_LIMIT = 30;
export const NAME_MAX = 60;

// SRG: the /srgssr/ paths stay on https (the older /m/…/mp3_128 paths send you on to http, which the browser blocks on an https page)
const srg = (path) => `https://stream.srg-ssr.ch/srgssr/${path}/mp3/128`;
/** The start list. name: the station's own name (not translated); note: English key for t(); q: the name the directory knows. */
export const START_STATIONS = [
  { id: 'srf1', name: 'Radio SRF 1', note: 'News, talk and music from Switzerland', q: 'SRF 1', url: srg('srf1'), home: 'https://www.srf.ch/audio/radio-srf-1' },
  { id: 'srf2', name: 'Radio SRF 2 Kultur', note: 'Culture, classical music and radio plays', q: 'SRF 2 Kultur', url: srg('srf2'), home: 'https://www.srf.ch/audio/radio-srf-2-kultur' },
  { id: 'srf3', name: 'Radio SRF 3', note: 'Pop and rock', q: 'SRF 3', url: srg('srf3'), home: 'https://www.srf.ch/audio/radio-srf-3' },
  { id: 'srf4', name: 'Radio SRF 4 News', note: 'News around the clock', q: 'SRF 4 News', url: srg('srf4news'), home: 'https://www.srf.ch/audio/radio-srf-4-news' },
  { id: 'virus', name: 'Radio SRF Virus', note: 'New music', q: 'SRF Virus', url: srg('srfvirus'), home: 'https://www.srf.ch/audio/radio-srf-virus' },
  { id: 'rsp', name: 'Radio Swiss Pop', note: 'Pop without talk', q: 'Radio Swiss Pop', url: srg('rsp'), home: 'https://www.radioswisspop.ch' },
  { id: 'rsc', name: 'Radio Swiss Classic', note: 'Classical music without talk', q: 'Radio Swiss Classic', url: srg('rsc_de'), home: 'https://www.radioswissclassic.ch' },
  { id: 'rsj', name: 'Radio Swiss Jazz', note: 'Jazz without talk', q: 'Radio Swiss Jazz', url: srg('rsj'), home: 'https://www.radioswissjazz.ch' },
  { id: 'dlf', name: 'Deutschlandfunk', note: 'News and background from Germany', q: 'Deutschlandfunk', url: 'https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3', home: 'https://www.deutschlandfunk.de' },
  { id: 'dlfk', name: 'Deutschlandfunk Kultur', note: 'Culture, features and radio plays', q: 'Deutschlandfunk Kultur', url: 'https://st02.sslstream.dlf.de/dlf/02/128/mp3/stream.mp3', home: 'https://www.deutschlandfunkkultur.de' },
  { id: 'nova', name: 'Deutschlandfunk Nova', note: 'Science and everyday life, young', q: 'Deutschlandfunk Nova', url: 'https://st03.sslstream.dlf.de/dlf/03/high/aac/stream.aac', home: 'https://www.deutschlandfunknova.de' },
];

/** The name of a station without the sound format and «Radio»: «Radio SRF 3 (AAC 192)» and «SRF 3» are the same station (impeccable 29.12.2026 F2). */
export const stationKey = (name) =>
  String(name ?? '')
    .toLowerCase()
    .replace(/\s*\((?:aac|mp3|ogg|hd|hq)[^)]*\)/g, '')
    .replace(/^radio\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();

/** A list of the directory without what stands above already (`known`: names) and without a second entry of the same station in another format. */
export function uniqueStations(list, known = []) {
  const seen = new Set(known.map(stationKey));
  const out = [];
  for (const s of Array.isArray(list) ? list : []) {
    const k = stationKey(s?.name);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}

/** A stream or web address we may use: https only (http becomes https for a homepage, a stream stays out), not too long. */
export function httpsUrl(raw, { upgrade = false } = {}) {
  let s = String(raw ?? '').trim();
  if (!s || s.length > 600) return '';
  if (upgrade && s.startsWith('http://')) s = `https://${s.slice(7)}`;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username ? u.href : '';
  } catch {
    return '';
  }
}

/** The address of a search in the directory (newest first by how often it is listened to). */
export const searchUrl = (host, q, limit = SEARCH_LIMIT) =>
  `https://${host}/json/stations/search?name=${encodeURIComponent(String(q ?? '').trim().slice(0, 60))}&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=${limit}`;

/** The country of a station in the language of the page («Schweiz»), from its country code; the directory's own (English) name without it. */
export function regionName(code, fallback = '') {
  const cc = String(code ?? '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return fallback;
  try {
    const lang = typeof document === 'undefined' ? 'en' : document.documentElement.lang || 'en';
    return new Intl.DisplayNames([lang], { type: 'region' }).of(cc) || fallback;
  } catch {
    return fallback;
  }
}

/** A station of the directory as our station; null without an https stream. */
export function stationFrom(x) {
  const url = httpsUrl(x?.url_resolved) || httpsUrl(x?.url);
  const uuid = String(x?.stationuuid ?? '').replace(/[^\w-]/g, '').slice(0, 40);
  const name = String(x?.name ?? '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  if (!url || !uuid || !name) return null;
  const bits = [regionName(x?.countrycode, String(x?.country ?? '').trim()), String(x?.tags ?? '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 2).join(', ')].filter(Boolean);
  return { id: `rb-${uuid}`, name, url, home: httpsUrl(x?.homepage, { upgrade: true }), info: bits.join(' · ').slice(0, 80) };
}

/** The stations of a directory answer: https only, each stream once, at most n. */
export function stationsFrom(list, n = SEARCH_LIMIT) {
  const out = [];
  const seen = new Set();
  for (const x of Array.isArray(list) ? list : []) {
    const s = stationFrom(x);
    if (!s || seen.has(s.url) || seen.has(s.id)) continue;
    seen.add(s.url).add(s.id);
    out.push(s);
    if (out.length >= n) break;
  }
  return out;
}

/** My stations of a stored state, cleaned (used by hoeren.js stateOf). */
export function stationsOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.stations) ? raw.stations : []) {
    const id = String(x?.id ?? '');
    const url = httpsUrl(x?.url);
    const name = String(x?.name ?? '').trim().slice(0, NAME_MAX);
    if (/^[\w-]{2,60}$/.test(id) && url && name && !out.some((s) => s.id === id)) out.push({ id, name, url, home: httpsUrl(x?.home, { upgrade: true }), info: String(x?.info ?? '').slice(0, 80) });
  }
  return { stations: out.slice(0, MAX_STATIONS) };
}

export const isMine = (st, id) => (st.stations ?? []).some((s) => s.id === id);
/** Star a station (it stands first) or take it off. */
export function withStation(st, s, on) {
  const rest = (st.stations ?? []).filter((x) => x.id !== s.id);
  if (!on) return { ...st, stations: rest };
  const url = httpsUrl(s.url);
  if (!url) return st;
  return { ...st, stations: [{ id: s.id, name: String(s.name).slice(0, NAME_MAX), url, home: s.home ?? '', info: s.info ?? '' }, ...rest].slice(0, MAX_STATIONS) };
}
export const withStationRenamed = (st, id, name) => ({ ...st, stations: (st.stations ?? []).map((s) => (s.id === id ? { ...s, name: String(name).trim().slice(0, NAME_MAX) || s.name } : s)) });

/** A station as an item of the player: live, no bar, nothing to remember. show: the line under the name (already translated). */
export const asItem = (s, show) => ({ id: `radio-${s.id}`, title: s.name, show, audio: s.url, link: s.home || '', live: true, station: s.id, q: s.q ?? s.name });

/** The station of the start list for an id (for the retry by name). */
export const startStation = (id) => START_STATIONS.find((s) => s.id === id) ?? null;
