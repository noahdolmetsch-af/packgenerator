/**
 * «Radio» on Hören: asks the open station directory Radio Browser (radio-browser.info, free, no key). Only the search word goes out.
 * Tries the next server of the directory when one does not answer (8 s each). The rules are in radio.js.
 */
import { RB_HOSTS, searchUrl, stationsFrom, SEARCH_LIMIT } from './radio.js';

async function ask(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Stations for a search word (https streams only). Throws when no server of the directory answers. */
export async function searchStations(q, limit = SEARCH_LIMIT) {
  let last;
  for (const host of RB_HOSTS) {
    try {
      return stationsFrom(await ask(searchUrl(host, q, limit)), limit);
    } catch (e) {
      last = e;
    }
  }
  throw last ?? new Error('no answer');
}

/** The current https stream of a station by its name (the retry when a stream of the start list does not play); '' when none. */
export async function streamFor(name) {
  try {
    const want = String(name).toLowerCase();
    const list = await searchStations(name, 8);
    return (list.find((s) => s.name.toLowerCase() === want) ?? list[0])?.url ?? '';
  } catch {
    return '';
  }
}
