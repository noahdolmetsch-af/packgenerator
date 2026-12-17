/**
 * Lernkreislauf (Auswerten Soll-Ist P2, Noah 16.12.2026 «3b», card «a) Erst nur Ansehen»): a try you finished with
 * «Keep it» is looked at again on its own, RECHECK_AFTER days after its end. Does the value still differ from the days
 * before the try, as it did during the try? Nothing new is stored: it reads the tries of «Eigene Experimente»
 * (versuche.js) and the same values as their look back (versuch-wert.js). Ride values are left out (rides are thin and
 * compared ride against ride). Pure, tested in tests/nachpruefung.test.js.
 */
import { addDays, daysBetween } from './base.js';
import { expEnd, expState } from './versuche.js';
import { sideOf, expResult, RIDE_METRICS, MIN_SIDE, CLEAR_AT } from './versuch-wert.js';

/** Days after the end of the try before it is looked at again. */
export const RECHECK_AFTER = 28;
/** The «now» side: the last this many days up to today. */
export const RECHECK_DAYS = 14;

/** The last day of a try that ended (early end or its last day). */
export const triedEnd = (e) => (e.stopped && e.stopped < expEnd(e) ? e.stopped : expEnd(e));

/** The try is looked at again only when it was kept, has a day value and is not a ride value. */
export const canRecheck = (e) => !!(e?.review?.keep === 'keep' && e.metric && !RIDE_METRICS.includes(e.metric));

/** The first day of data a recheck reads: the days before the try (as long as the try). */
export const recheckFrom = (e) => addDays(e.from, -e.days);

const clearOf = (a, b) => {
  if (a.n < MIN_SIDE || b.n < MIN_SIDE) return null;
  const diff = a.mean - b.mean;
  const se = Math.sqrt(a.sd ** 2 / a.n + b.sd ** 2 / b.n);
  return { diff, se, dir: diff !== 0 && Math.abs(diff) > CLEAR_AT * se ? (diff > 0 ? 'up' : 'down') : '' };
};

/**
 * The look again of one try, or null when it is not looked at again (canRecheck).
 * → { due: false, at } before RECHECK_AFTER days, else
 *   { due: true, weeks, now, before, diff, tried: 'up'|'down'|'unclear'|'few', verdict }
 * verdict: 'few' (under MIN_SIDE values on one side) · when the try showed a clear difference: 'holds' (still clear,
 * the same way), 'faded' (no clear difference any more), 'turned' (clear the other way) · else the plain
 * comparison 'up' | 'down' | 'unclear'.
 */
export function recheckOf(e, get, today) {
  if (!canRecheck(e) || typeof get !== 'function' || expState(e, today) !== 'done') return null;
  const end = triedEnd(e);
  const since = daysBetween(end, today);
  if (since < RECHECK_AFTER) return { due: false, at: addDays(end, RECHECK_AFTER) };
  const tried = expResult(e, get, end);
  const before = tried?.before ?? sideOf([], get);
  const nowDays = Array.from({ length: RECHECK_DAYS }, (_, i) => addDays(today, i - RECHECK_DAYS + 1));
  const now = sideOf(nowDays, get);
  const c = clearOf(now, before);
  const triedDir = tried?.verdict ?? 'few';
  let verdict = 'few';
  if (c) {
    if (triedDir === 'up' || triedDir === 'down') verdict = c.dir === triedDir ? 'holds' : c.dir ? 'turned' : 'faded';
    else verdict = c.dir || 'unclear';
  }
  return { due: true, weeks: Math.floor(since / 7), now, before, diff: c?.diff ?? null, tried: triedDir, verdict };
}

/** The newest finished try with this question (the outcome «Gut tut» shows instead of «Test it»), or null. */
export function lastDoneTry(exps, q, today) {
  return (exps ?? []).filter((e) => e.q === q && expState(e, today) === 'done').sort((a, b) => (a.from < b.from ? 1 : -1))[0] ?? null;
}
