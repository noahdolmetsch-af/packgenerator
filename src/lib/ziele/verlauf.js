/**
 * «Ziele im Blick», Stufe 2 (Noah 05.12.2026 «2c»): the history behind a tapped goal. Pure rules, tested in tests/ziele-verlauf.test.js.
 *  - yearSeries():   the sum of the year month by month against the straight line to the goal, and «if it goes on like this» from now on.
 *  - weekSeries():   the hours of the weeks (done against planned) for the goals of the week.
 *  - reachOf():      how far the pace reaches: 'sure' (at or over the goal), 'close' (within a tenth) or 'far'.
 *  - realistic():    the offer «Ziel realistisch?»: only when the pace is far from the goal; it is a question to look at, never a verdict.
 */

const MONTHS = 12;
const dayN = (d) => Math.round(Date.parse(`${d}T00:00:00Z`) / 864e5);

/** Days of the year gone (1 = 1 Jan) and the length of the year. */
export function yearDays(today) {
  const y = Number(today.slice(0, 4));
  const start = Date.UTC(y, 0, 1) / 864e5;
  const total = Date.UTC(y + 1, 0, 1) / 864e5 - start;
  return { elapsed: dayN(today) - start + 1, total };
}

/**
 * The year in twelve months. points: [{ date, v }] (rides, zone minutes); of: the goal; today.
 * → { actual: [sum at the end of the month | null after this month], plan: [the straight line to the goal], projected: [from this month on, the pace carried on | null before],
 *     have, month (0…11, this month) }
 */
export function yearSeries({ points = [], of = 0, today }) {
  const y = today.slice(0, 4);
  const month = Number(today.slice(5, 7)) - 1;
  const per = Array(MONTHS).fill(0);
  for (const p of points) {
    if (typeof p?.date !== 'string' || p.date.slice(0, 4) !== y || p.date > today) continue;
    per[Number(p.date.slice(5, 7)) - 1] += Number(p.v) || 0;
  }
  let run = 0;
  const actual = per.map((v, i) => (i <= month ? Math.round((run += v)) : null));
  const have = actual[month] ?? 0;
  const { elapsed, total } = yearDays(today);
  const rate = elapsed > 0 ? have / elapsed : 0;
  const plan = Array.from({ length: MONTHS }, (_, i) => Math.round((of * (i + 1)) / MONTHS));
  const projected = Array.from({ length: MONTHS }, (_, i) => {
    if (i < month) return null;
    if (i === month) return have;
    const endOfMonth = Date.UTC(Number(y), i + 1, 1) / 864e5 - Date.UTC(Number(y), 0, 1) / 864e5;
    return Math.round(have + rate * Math.min(total, endOfMonth) - rate * elapsed);
  });
  return { actual, plan, projected, have, month };
}

/** The weeks of a plan: [{ key, kw, doneMins, plannedMins, current, future }] → hours per week (done only up to this week). */
export function weekSeries(weeks = [], goalMins = 0) {
  const r = (m) => Math.round((m / 60) * 10) / 10;
  return {
    done: weeks.map((w) => (w.future ? null : r(w.doneMins))),
    plan: weeks.map((w) => (w.plannedMins > 0 ? r(w.plannedMins) : null)),
    goal: goalMins > 0 ? r(goalMins) : null,
  };
}

/** How far a pace reaches the goal. */
export const reachOf = (projected, target) => (!(target > 0) ? null : projected >= target ? 'sure' : projected >= target * 0.9 ? 'close' : 'far');

/**
 * «Ziel realistisch?»: an offer to look at the goal again, only when the pace falls short by more than a tenth. → { projected, target } or null.
 * Never a verdict, never automatic: the goal stays as it is until you change it.
 */
export function realistic(forecast) {
  if (!forecast || forecast.reach !== 'far') return null;
  return { projected: forecast.projected, target: forecast.target };
}
