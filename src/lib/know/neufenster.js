/**
 * «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a», docs/decisions/update-fenster.md): after an update one window opens by itself,
 * on any page, with the three newest news (PR, first test step, «Works» / «Does not work»). It replaces the card on Today.
 *   «Done» (the main button) closes it for this version; «Later» (also ×, Escape, back) brings it back at the next opening after an
 *   hour (rule 19 of the check-in windows, clear/CheckWindow.svelte). The switch under Me › What is new stays (default on).
 * It never reloads the app (rule of 27.11.2026) and never opens over something the person is doing: another window, a running tour,
 * a typed field, a running recording, a hidden page.
 * Pure parts (tested in tests/neufenster.test.js) and the small device store; the window itself is know/NeuFenster.svelte.
 */
import { newsHint, newerThan, SEEN_KEY, BEFORE } from '../whatsnew.js';
import { messageOn } from './wasneu.js';
import { readUpdate, writeUpdate, readMute } from './wasneuStore.js';
import { localDay } from '../localday.js';

export const LATER_KEY = 'wasneu.later';
/** «Later» = at the next opening after this long (rule 19: one hour). */
export const LATER_MS = 60 * 60 * 1000;
/** The window shows this many news in full; the rest is one tap away («All news with test steps»). */
export const SHOWN = 3;

/** The news the window shows: the newest `SHOWN` that have a title (the older lines of the index have none), and how many more there are. */
export function windowNews(entries = []) {
  const full = entries.filter((e) => e?.title);
  const shown = full.slice(0, SHOWN);
  return { shown, more: Math.max(0, entries.length - shown.length) };
}

/** «Later» is still running: now is before the stored time. */
export const laterOn = (until, now = Date.now()) => {
  const at = Date.parse(until ?? '');
  return Number.isFinite(at) && now < at;
};

/** Should the window open now (apart from what the person is doing)? The update is stored, it is this version, not closed with «Done», not postponed. */
export const windowDue = ({ update = null, mute = null, current, today = null, later = null, now = Date.now() } = {}) => messageOn({ update, mute, current, today }) && !laterOn(later, now);

const readLater = () => {
  try {
    return localStorage.getItem(LATER_KEY);
  } catch {
    return null;
  }
};
export function writeLater(now = Date.now()) {
  try {
    localStorage.setItem(LATER_KEY, new Date(now + LATER_MS).toISOString());
  } catch {
    /* private mode: it comes at the next start */
  }
}

/**
 * Notes a new version on this device (the same rule as Today used to apply, now on any page): the version seen last is kept, and after a real
 * update (a version was seen before) the update is stored with the version it came from. Idempotent: Today may have done it first.
 */
export async function noteUpdate(db, current) {
  let seen = null;
  try {
    seen = localStorage.getItem(SEEN_KEY);
  } catch {
    return null; // private mode: nothing stored, no window
  }
  const hasData = (await Promise.all([db.trips.count(), db.items.count(), db.bikes.count()])).some((n) => n > 0);
  const h = newsHint(seen, hasData, current);
  try {
    if (h.mark) localStorage.setItem(SEEN_KEY, h.mark);
  } catch {
    /* private mode */
  }
  if (h.show && seen) writeUpdate({ v: h.mark, from: seen, at: localDay() });
  return readUpdate();
}

/** What the window would show now: { update, entries } or null. */
export function pending(current, now = Date.now()) {
  const update = readUpdate();
  if (!windowDue({ update, mute: readMute(), current, today: localDay(new Date(now)), later: readLater(), now })) return null;
  return { update, entries: newerThan(update.from ?? BEFORE) };
}

/** Is the person busy? Another window is open, a tour runs, a field has the cursor, a recording runs, the page is hidden. */
export function busy(doc = document, held = () => false) {
  if (doc.hidden || held()) return true;
  if (doc.querySelector('dialog[open], [data-tour]')) return true;
  const a = doc.activeElement;
  return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
}
