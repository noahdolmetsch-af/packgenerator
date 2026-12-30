/**
 * «Antworten ausgewertet»: the rules for the sentences on the page (Noah «alle Befunde» 29.12.2026, test of the page with impeccable).
 * A sentence is only written when enough answers stand behind it: a single answer never makes a statement. Pure; tests/antworten-saetze.test.js.
 */
import { addDays } from '../../flow.js';

/** At least this many days with an answer for a course, at least this many answers per weekday / half for a comparison. */
export const MIN_DAYS = 3;
export const MIN_EACH = 3;

const round1 = (x) => Math.round(x * 10) / 10;
const mean = (xs) => (xs.length ? round1(xs.reduce((s, x) => s + x, 0) / xs.length) : null);

/**
 * «Zuletzt Ø 6, 1 weniger als in den ersten 7 Tagen»: the mean of the last 7 days with answers against the mean of the first 7 days,
 * counted from the first answer. rows: [{ day, v }] per day (v: the answer of the day or null), oldest first.
 * Needs at least 6 days with an answer and two windows that do not overlap, else null.
 * → { dir: 'more' | 'less' | 'same', now, d, to, from } (d: the unsigned difference)
 */
export function trend(rows = []) {
  const ans = rows.filter((r) => Number.isFinite(r.v));
  if (ans.length < 2 * MIN_DAYS) return null;
  const from = ans[0].day;
  const to = ans.at(-1).day;
  const firstEnd = addDays(from, 6);
  const lastStart = addDays(to, -6);
  if (firstEnd >= lastStart) return null;
  const a = mean(ans.filter((r) => r.day >= from && r.day <= firstEnd).map((r) => r.v));
  const b = mean(ans.filter((r) => r.day >= lastStart && r.day <= to).map((r) => r.v));
  if (a == null || b == null) return null;
  const d = round1(Math.abs(b - a));
  return { dir: d === 0 ? 'same' : b > a ? 'more' : 'less', now: b, d, to, from };
}

/**
 * Which weekday has the highest mean, said only when it is a clear difference. rows: [{ i, n, mean }] (Monday first), scale: a 1–10 answer.
 * → { kind: 'few' } (under 3 weekdays with 3 answers), { kind: 'flat' } (the means lie close together: under 1 point on a scale, under 10 % otherwise),
 *   { kind: 'best', days: [i …] } (every weekday that shares the highest mean).
 */
export function weekdayBest(rows = [], scale = false) {
  const ok = rows.filter((r) => r.n >= MIN_EACH && r.mean != null);
  if (ok.length < 3) return { kind: 'few' };
  const hi = Math.max(...ok.map((r) => r.mean));
  const lo = Math.min(...ok.map((r) => r.mean));
  const need = scale ? 1 : Math.max(0.1 * Math.abs(hi), 0.1);
  if (hi - lo < need) return { kind: 'flat' };
  return { kind: 'best', days: ok.filter((r) => r.mean === hi).map((r) => r.i) };
}

/** The comparison of two halves is only worth a sentence when both halves have at least 3 answers. h: valueHalves() or null. */
export const halvesEnough = (h) => !!h && h.rows.every((r) => r.n >= MIN_EACH);

/**
 * The months of the table «Pro Monat»: months without an answer before the first and after the last answer are left out (the period only
 * touches them), those in between stay. rows: newest first.
 */
export function trimMonths(rows = []) {
  let a = 0;
  let b = rows.length;
  while (a < b && rows[a].n === 0) a++;
  while (b > a && rows[b - 1].n === 0) b--;
  return rows.slice(a, b);
}
