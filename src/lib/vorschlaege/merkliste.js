// «Merkliste» (Noah 07.12.2026 «2.1», 10.12.2026 «1-7 alle umsetzen»): tours the person keeps an eye on, each with its best weather window.
// Stored in the settings row «tourmerkliste» = { saved: [tour ids] } (next to «tourvorschlaege» with the hidden ones), so it travels with the backup.
import { bestDay } from './wetter.js';

export const SAVE_KEY = 'tourmerkliste';

/** The saved ids of the stored value (anything else is ignored). */
export const savedOf = (value) => (Array.isArray(value?.saved) ? [...new Set(value.saved.filter((x) => typeof x === 'string'))] : []);

/** Put an id on the list or take it off again. */
export const toggleSaved = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** The saved tours that still exist and are not hidden, in the order they were saved. */
export function savedTours(tours, saved, hidden = []) {
  const byId = new Map((tours ?? []).map((x) => [x.id, x]));
  const no = new Set(hidden);
  return saved.map((id) => byId.get(id)).filter((x) => x && !no.has(x.id));
}

const RANK = { good: 0, fair: 1 };

/** The best day of the next ten days for one tour, { date, level, reasons, … }, or null (no forecast or no good or fair day). */
export const windowOf = (tour, wx, today) => (wx ? bestDay(tour, wx, today) : null);

/** The tours with their best window first: the earliest good day, then the earliest fair day, then the ones without a window. Stable. */
export function byWindow(list, wx, today) {
  const keyed = list.map((tour, i) => {
    const w = windowOf(tour, wx, today);
    return { tour, i, r: w ? RANK[w.level] ?? 2 : 3, d: w ? w.date : '9999' };
  });
  keyed.sort((a, b) => a.r - b.r || (a.d < b.d ? -1 : a.d > b.d ? 1 : 0) || a.i - b.i);
  return keyed.map((k) => k.tour);
}
