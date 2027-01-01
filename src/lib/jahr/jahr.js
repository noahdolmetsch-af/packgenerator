/**
 * «Mein Jahr» (Noah «1-5a» 01.01.2027, Thread «Neue Ideen für die App gemeinsam entwickeln», Idee a; `docs/decisions/mein-jahr.md`): the page
 * #/flow/jahr looks back on the bike year and offers up to three goals for the next one. Pure functions, tested in tests/jahr.test.js.
 *
 * Nothing is counted again: the km and the metres are `yearSums` and the months are `monthKm` of the year goals (flow/yeargoals.js), over the
 * same list of rides as the year goal and «Diese Woche» (kmbook.js withStravaRides); the hours, the longest ride and the ride with the most
 * climbing come from the Strava rides of the bike (`movingS`, `km`, `hm`). The hours of all sports, the days and the other sports stay in the
 * Sportjahr, the summits in the Gipfelbuch; this page only points to them.
 */
import { yearSums, monthKm, SUMMER_MONTHS } from '../flow/yeargoals.js';

/** The last day a year counts: its 31 December, or today in the running year. */
export const yearEnd = (year, today) => (`${year}-12-31` > today ? today : `${year}-12-31`);

/** The years that hold a ride (counted rides or Strava rides of the bike), newest first. */
export function yearsWithRides(rides = [], acts = []) {
  const ys = new Set();
  for (const r of rides ?? []) if (typeof r?.date === 'string' && Number(r.km) > 0) ys.add(r.date.slice(0, 4));
  for (const a of acts ?? []) if (typeof a?.day === 'string' && Number(a.km) > 0) ys.add(a.day.slice(0, 4));
  return [...ys].sort().reverse();
}

/** The year the page opens on: the one before in January and February, when the new year has no rides yet, else the running one. */
export function startYear(today, years = []) {
  const y = Number(today.slice(0, 4));
  const last = String(y - 1);
  if (Number(today.slice(5, 7)) <= 2 && years.includes(last)) return last;
  return years.includes(String(y)) ? String(y) : (years[0] ?? String(y));
}

/**
 * The bike year: { year, km, hm, hours, n, months (12 km), best: { month, km } | null, longest, climb } (longest and climb: { id, name, day, km, hm } | null).
 * rides: withStravaRides (counted rides); acts: the Strava rides of the bike (kmbook.js bikeActs).
 */
export function jahrOf(rides = [], acts = [], year, today) {
  const end = yearEnd(year, today);
  const sums = yearSums(rides, end);
  const months = monthKm(rides, end);
  const inYear = (acts ?? []).filter((a) => typeof a?.day === 'string' && a.day.slice(0, 4) === year && a.day <= end);
  const secs = inYear.reduce((s, a) => s + (Number(a.movingS) || 0), 0);
  const top = (pick) => inYear.reduce((b, a) => (pick(a) > (b ? pick(b) : 0) ? a : b), null);
  const short = (a) => (a ? { id: String(a.id ?? ''), name: a.name ?? '', day: a.day, km: Math.round(Number(a.km) || 0), hm: Number.isFinite(a.hm) ? Math.round(a.hm) : null } : null);
  const max = Math.max(...months);
  return {
    year,
    km: sums.km,
    hm: sums.hm,
    hours: Math.round(secs / 3600),
    n: (rides ?? []).filter((r) => typeof r?.date === 'string' && r.date.slice(0, 4) === year && r.date.slice(0, 10) <= end).length,
    months,
    best: max > 0 ? { month: months.indexOf(max) + 1, km: max } : null,
    longest: short(top((a) => Number(a.km) || 0)),
    climb: short(top((a) => (Number.isFinite(a.hm) ? a.hm : 0))),
  };
}

/** How a number of this year stands against the year before: 1 more, -1 less, 0 about the same (within 2 %); null when the year before has none. */
export const direction = (now, before) => (before > 0 ? (Math.abs(now - before) / before < 0.02 ? 0 : now > before ? 1 : -1) : null);

/** A round goal above what the year brought: `growth` on top, up to the next step of the size class (`steps`: [[below, step], …, step]). */
function roundUp(value, growth, steps) {
  const want = value * growth;
  const step = (steps.find(([below]) => value < below) ?? [0, steps.at(-1)[1]])[1];
  return Math.ceil(want / step) * step;
}
const KM_STEPS = [[1000, 100], [3000, 250], [Infinity, 500]];
const HM_STEPS = [[20000, 1000], [50000, 2500], [150000, 5000], [Infinity, 10000]];

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * The summer month with next to no riding, when the others were busy: { month, km, of } or null. It needs three summer months with rides;
 * a month counts as a gap below a quarter of the middle of the others; the offered least is 30 % of that middle, in steps of 50 km (at least 50).
 */
export function summerGap(months = []) {
  const summer = SUMMER_MONTHS.map((m) => ({ month: m, km: months[m - 1] ?? 0 }));
  if (summer.filter((s) => s.km > 0).length < 3) return null;
  const low = summer.reduce((a, b) => (b.km < a.km ? b : a));
  const mid = median(summer.filter((s) => s !== low).map((s) => s.km));
  if (mid < 100 || low.km >= mid / 4) return null;
  return { month: low.month, km: low.km, of: Math.max(50, Math.round((mid * 0.3) / 50) * 50) };
}

/**
 * Up to three offers for the year after `y` (y: jahrOf of the finished year; goals: goalsOf of the stored year goals):
 * [{ key: 'km' | 'hm' | 'min', of, have, now (the goal today or null), same (already that goal), gap? }]. Only from what the year showed; nothing is saved here.
 */
export function vorschlaege(y, goals) {
  const out = [];
  const add = (key, of, have, extra = {}) => out.push({ key, of, have, now: goals?.[key]?.of ?? null, same: goals?.[key]?.of === of && goals?.[key]?.on !== false, ...extra });
  if (y.km >= 300) add('km', roundUp(y.km, 1.05, KM_STEPS), y.km);
  if (y.hm >= 5000) add('hm', roundUp(y.hm, 1.03, HM_STEPS), y.hm);
  const gap = summerGap(y.months);
  if (gap) add('min', gap.of, gap.km, { gap });
  return out;
}
