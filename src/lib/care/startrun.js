/**
 * «Startpunkte schnell setzen» (Noah 01.12.2026 «2a»): one tap per part instead of the long window.
 * A part without a start point can be answered with «new with the bike» (the day the bike came, the bike's km then)
 * or «about a year ago» (a year back, but never before the bike came). «Don't know» sets nothing.
 * The entry has the same shape as the one `StartPointDialog` saves, so wear and reminders treat it alike.
 * Pure functions, tested in tests/startrun.test.js.
 */
import { kmOn, partStart } from '../kmbook.js';

/** `date` minus one calendar year as YYYY-MM-DD (29 Feb → 28 Feb). */
export function yearBefore(date) {
  const [y, m, d] = date.split('-').map(Number);
  const last = new Date(Date.UTC(y - 1, m, 0)).getUTCDate();
  const p = (n) => String(n).padStart(2, '0');
  return `${y - 1}-${p(m)}-${p(Math.min(d, last))}`;
}

/** The day the bike came: the purchase date, else the oldest start entry of the ride ledger, else null. */
export function cameDay(bike, entries = []) {
  const starts = entries.filter((e) => e.bikeId === bike.id && e.kind === 'start' && e.date).map((e) => e.date).sort();
  return bike.bought || starts[0] || null;
}

/**
 * The start entry for a quick answer, or null for an answer that sets nothing.
 * kind: 'new' | 'year'. entries: the ride ledger rows (all bikes are fine). today: YYYY-MM-DD.
 */
export function quickEntry(kind, bike, entries, today) {
  if (kind !== 'new' && kind !== 'year') return null;
  const came = cameDay(bike, entries);
  let date;
  if (kind === 'new') date = came ?? today;
  else {
    date = yearBefore(today);
    if (came && came > date) date = came;
  }
  const km = kmOn(entries, bike.id, date) ?? 0;
  return { date, km, value: null, action: 'replace', result: 'done', by: null, model: null, note: '', start: kind === 'new', carried: 0, from: null };
}

/** The parts still without a start point, in the order the bike lists them. */
export const withoutStart = (parts = []) => parts.filter((p) => !partStart(p));

/** The parts of a bike with the new entry put in date order (the mounting goes before the work after it). */
export function withStart(parts, key, entry) {
  return parts.map((p) => {
    if (p.key !== key) return p;
    const history = [...(p.history ?? [])];
    const at = history.findIndex((h) => (h.date ?? '') > entry.date);
    history.splice(at < 0 ? history.length : at, 0, entry);
    return { ...p, history };
  });
}
