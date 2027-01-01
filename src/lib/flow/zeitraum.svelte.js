/**
 * «Zeitraum je Seite merken» (Noah 22.11.2026 «4b»): every page of Auswerten remembers its own mode and range
 * (`pg.period.<page>`); a page that has none yet starts from the old shared choice (`pg.period`).
 * The chosen period of Auswerten (Noah 05.11.2026 «3a»): the mode and an own range are remembered on this device
 * (localStorage `pg.period`); paging back (‹) starts at the present again with every visit. Browser storage can
 * be missing (private window): then the switch simply starts with the week.
 */
import { normalize, DEFAULT_PERIOD } from './zeitraum.js';

const KEY = 'pg.period';
let page = '';
// a page may start from the choice of a sister page, and from a given mode when nobody chose yet (Klicktest 21.12.2026 B1: the page of one sport opened on «Week»,
// a Monday = one day, and did not carry the period chosen in the Sports year)
let like = '';
let first = null;

function load() {
  try {
    const own = page && localStorage.getItem(`${KEY}.${page}`);
    const r = JSON.parse(own || (like && localStorage.getItem(`${KEY}.${like}`)) || (first ? JSON.stringify(first) : '') || localStorage.getItem(KEY) || 'null');
    return { ...normalize(r), back: 0 };
  } catch {
    return { ...DEFAULT_PERIOD };
  }
}

export const period = $state(load());

/** A page of Auswerten says who it is: its own remembered choice is read, and every later choice is saved for it. */
export function enterPage(name, { from = '', mode = null } = {}) {
  page = name;
  like = from;
  first = mode ? { mode } : null;
  Object.assign(period, load());
}

export function setPeriod(next) {
  const p = normalize(next);
  Object.assign(period, p);
  try {
    localStorage.setItem(page ? `${KEY}.${page}` : KEY, JSON.stringify({ mode: p.mode, from: p.from, to: p.to }));
  } catch {
    /* not saved: the choice still counts until the page is left */
  }
}

/** Another page sets the remembered choice of one page of Auswerten before it opens it (the January chip «Your sports year» → Sportjahr). */
export function rememberFor(name, next) {
  const p = normalize(next);
  try {
    localStorage.setItem(`${KEY}.${name}`, JSON.stringify({ mode: p.mode, from: p.from, to: p.to }));
  } catch {
    /* not saved: the page opens on its own period */
  }
}
